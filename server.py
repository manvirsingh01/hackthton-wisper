import asyncio
from functools import lru_cache
import json
import os
import re
import secrets
import time
from collections import OrderedDict, deque
from contextlib import asynccontextmanager, suppress
from datetime import date
from fastapi import Depends, FastAPI, Header, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from starlette.responses import FileResponse, Response
from access import allowed, authenticate, identity, throttle, visible
from push import deliver, subscription_valid
from providers import gemini_json, gemini_translate, nlu_available, router
from storage import digest, execute, get, issue, save, trips

LANGS = {"en","hi","pa","ta","te","kn","mr","bn"}
ON_SERVERLESS = bool(os.getenv("VERCEL") or os.getenv("WISPER_ALLOW_PUBLIC_DEMO"))
try:
    configured_agencies = json.loads(os.getenv("AGENCY_ACCOUNTS") or "{}")
except (ValueError, TypeError):
    # A malformed AGENCY_ACCOUNTS should not crash the whole app; fall back to demo mode.
    configured_agencies = {}
agency_password = (os.getenv("AGENCY_PASSWORD") or "").strip()
if not isinstance(configured_agencies,dict) or any(
        not isinstance(name,str) or not name.strip() or not isinstance(password,str) or not password.strip()
        for name,password in configured_agencies.items()):
    configured_agencies = {}
agencies = configured_agencies or {"Wisper":agency_password or "demo"}
demo = not configured_agencies and not agency_password
host_bind = os.getenv("HOST_BIND", "127.0.0.1")
# This guard protects a *self-hosted* box from exposing demo creds. On a managed
# serverless host (Vercel) a demo deployment is intentional, so skip it there.
if (not ON_SERVERLESS
        and (demo or any(password=="demo" for password in agencies.values()))
        and host_bind not in {"127.0.0.1", "localhost", "::1"}):
    raise RuntimeError("Set non-demo agency credentials before exposing the app beyond localhost")
clients = {}
failures = OrderedDict()
MAX_LOGIN_CLIENTS = 4096
HISTORY_LIMIT = 500
try:
    GROUP_SIZE_LIMIT = max(1, int(os.getenv("GROUP_SIZE_LIMIT", "60")))
except ValueError:
    GROUP_SIZE_LIMIT = 60


CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"


def trip_code(destination="", start=""):
    """Readable joining code, e.g. GOA-10DEC-K7M2Q9XB. The random part keeps it hard to guess."""
    prefix = re.sub(r"[^A-Z]", "", str(destination).upper())[:6] or "TRIP"
    try:
        stamp = date.fromisoformat(str(start)).strftime("%d%b").upper()
    except ValueError:
        stamp = ""
    while True:
        code = "-".join(filter(None, [prefix, stamp, "".join(secrets.choice(CODE_ALPHABET) for _ in range(8))]))
        if not get(code):
            return code


def trip_title(destination, start, end):
    """A full descriptive name when the agency does not supply one."""
    try:
        first, last = date.fromisoformat(start), date.fromisoformat(end)
    except (TypeError, ValueError):
        return f"{destination} group trip"
    days = (last - first).days + 1
    span = (f"{first.day}–{last.day} {last:%b %Y}" if (first.year, first.month) == (last.year, last.month)
            else f"{first:%d %b} – {last:%d %b %Y}")
    return f"{destination} {days}-day group trip · {span}"


def blank(name, agency, guide, contact, destination="", start=""):
    code = trip_code(destination, start)
    return dict(name=name, agency=agency, code=code, guide=guide, contact=contact,
                guide_code=secrets.token_urlsafe(10), destination="", start="", end="", status="Planning",
                stops=[], members=[], people={}, alerts=[], help_requests={}, receipts={}, history=[],
                reminders=[], metrics={"feedback":{}, "voice":[], "coordination":{}, "attendance":{}},
                conversations={}, updates=[], next_update_index=0,
                approval="Awaiting guide plan", events=[], calls={}, guide_language="en")


# Approval stages: the agency assigns a guide, the guide submits a plan, the agency
# approves it, and only then can tourists join with the trip's joining code.
APPROVED="Approved"
OPEN_FOR_PLANNING=("Awaiting guide plan","Changes requested")


def notify(t, audience, kind, text):
    """Add an in-app notification for "agency", "guide", "tourists" or "tourist:<id>"."""
    append_recent(t.setdefault("events",[]),dict(id=secrets.token_hex(6),at=int(time.time()),kind=kind,
                                                 text=str(text)[:300],audience=list(audience)))


def append_recent(items, item):
    items.append(item)
    if len(items) > HISTORY_LIMIT:
        del items[:-HISTORY_LIMIT]


def deduplicate_stops(t):
    seen=set()
    stops=[]
    removed=[]
    for stop in t["stops"]:
        identity=(str(stop["place"]).strip().casefold(),stop["at"])
        if identity in seen:
            removed.append(stop)
        else:
            seen.add(identity)
            stops.append(stop)
    if removed:
        t["stops"]=stops
        duplicate_reminders={
            f"{kind}/{stop['id']}/{stop['at']}"
            for stop in removed for kind in ("reminder","started")
        }
        t["reminders"]=[r for r in t["reminders"] if r.get("id") not in duplicate_reminders]
    return bool(removed)


def clean_stop(place, at, minutes=45, instructions="", kind="Sightseeing"):
    if not isinstance(place,str) or not place.strip() or len(place)>500:
        raise HTTPException(400,"Enter a meeting point")
    if type(at) is not int or not 0<at<4102444800 or type(minutes) is not int or not 1<=minutes<=1440:
        raise HTTPException(400,"Check the time and duration of each stop")
    return dict(id=secrets.token_hex(8),place=place.strip(),at=at,end=at+minutes*60,
                instructions=str(instructions)[:500],kind=str(kind)[:60],status="Upcoming")


def add_stops(t, items):
    if not isinstance(items,list) or not 1<=len(items)<=100: raise HTTPException(400,"Review the proposed stops")
    stops=[clean_stop(s.get("place"),s.get("at"),s.get("minutes",45),s.get("instructions",""),s.get("kind","Sightseeing")) for s in items if isinstance(s,dict)]
    if len(stops)!=len(items): raise HTTPException(400,"Invalid stop")
    combined={"stops":t["stops"]+stops,"reminders":t["reminders"]}
    deduplicate_stops(combined)
    if len(combined["stops"])>100: raise HTTPException(400,"A trip can have at most 100 stops")
    t["stops"]=sorted(combined["stops"],key=lambda s:s["at"])
    t["reminders"]=combined["reminders"]


def seed_demo():
    """Fresh sample data showing each stage of the agency → guide → tourist workflow."""
    agency=next(iter(agencies))
    now=int(time.time()//300*300)
    today=date.fromtimestamp(now)
    day=lambda offset:date.fromordinal(today.toordinal()+offset).isoformat()

    def trip(name, destination, guide, contact, guide_code, start, end, code=None):
        t=blank(name,agency,guide,contact,destination,start)
        t.update(destination=destination,start=start,end=end,guide_code=guide_code,demo=True)
        if code: t["code"]=code
        return t

    def stops(t, first, plan):
        for offset,minutes,place,kind,note in plan:
            t["stops"].append(clean_stop(place,first+offset*60,minutes,note,kind))

    # 1. Live trip: approved, under way, with travellers and an open help alert.
    jaipur=trip("Jaipur Heritage Trail · Pink City in 2 days","Jaipur","Aditi Sharma","+91 98290 11223",
                "GUIDE-JAIPUR",day(0),day(1),"JAIPUR")
    stops(jaipur,now,[
        (-150,90,"Amber Fort · Suraj Pol gate","Sightseeing","Elephant-free ramp walk; carry water."),
        (-25,45,"Panna Meena ka Kund stepwell","Sightseeing","Photos from the top steps only."),
        (35,60,"Laxmi Mishthan Bhandar · Johari Bazaar","Meal","Group lunch, vegetarian thali booked."),
        (120,90,"City Palace · Virendra Pol entrance","Sightseeing","Tickets are with the guide."),
        (240,30,"Hawa Mahal · front viewpoint","Meeting Point","Meet across the road at the café."),
        (1260,60,"Jantar Mantar observatory","Sightseeing","Audio guides available at the gate."),
        (1350,90,"Bapu Bazaar","Shopping","Free time; meet at the main gate.")])
    jaipur.update(status="Active",approval=APPROVED,guide_language="hi")
    for uid,(name,lang) in {"demo-meera":("Meera Iyer","hi"),"demo-arjun":("Arjun Mehta","pa"),"demo-sophie":("Sophie Martin","en")}.items():
        jaipur["members"].append(name)
        jaipur["people"][uid]={"name":name,"language":lang,"phone":"","resume":digest(secrets.token_urlsafe(24))}
    jaipur["help_requests"]["demo-sophie"]=dict(name="Sophie Martin",phone="",opened=now-300,status="Open",share_agency=True,
        detail="I am at the stepwell exit but cannot see the group.",location=[26.9874,75.8560])
    notify(jaipur,["guide","agency"],"alert","Help alert: Sophie Martin — I am at the stepwell exit but cannot see the group.")
    notify(jaipur,["agency"],"join","Meera Iyer, Arjun Mehta and Sophie Martin joined the trip.")

    # 2. Just assigned: the guide has been asked to plan it.
    goa=trip("Goa Coastal Escape · beaches and forts","Goa","Ravi Naik","+91 98450 12345","GUIDE-GOA",day(10),day(13))
    notify(goa,["guide"],"assignment","New assignment: Goa Coastal Escape. Plan the itinerary and submit it for approval.")

    # 3. Planned by the guide and waiting for the agency.
    varanasi=trip("Varanasi Ghats & Temples · spiritual weekend","Varanasi","Kavya Rao","+91 94150 67890",
                  "GUIDE-VARANASI",day(20),day(21))
    first=int(time.mktime(date.fromisoformat(day(20)).timetuple()))
    stops(varanasi,first,[
        (330,90,"Dashashwamedh Ghat · sunrise boat ride","Sightseeing","Meet at the ghat steps at 5:30 AM."),
        (480,60,"Kashi Vishwanath Temple","Sightseeing","No phones or bags inside."),
        (630,60,"Kashi Chat Bhandar","Meal","Try the tamatar chaat."),
        (1080,75,"Dashashwamedh Ghat · Ganga aarti","Meeting Point","Front rows are reserved for the group."),
        (1770,120,"Sarnath · Dhamek Stupa","Sightseeing","Museum closes on Fridays.")])
    varanasi["approval"]="Awaiting agency approval"
    varanasi["plan_note"]="Sunrise boat ride and evening aarti on day one, Sarnath on day two."
    notify(varanasi,["agency"],"approval","Kavya Rao submitted the plan for Varanasi Ghats & Temples for approval.")

    # 4. Finished last month.
    kerala=trip("Kerala Backwaters · Alleppey houseboat","Alappuzha","Joseph Thomas","+91 94470 33445",
                "GUIDE-KERALA",day(-21),day(-19))
    first=int(time.mktime(date.fromisoformat(day(-21)).timetuple()))
    stops(kerala,first,[(600,180,"Alappuzha houseboat jetty","Travel","Board by 10 AM."),
                        (1500,90,"Marari Beach","Free Time",""),(2040,60,"Kumarakom Bird Sanctuary","Sightseeing","")])
    kerala.update(status="Completed",approval=APPROVED,members=["Rahul Verma","Ananya Das"])
    for t in (jaipur,goa,varanasi,kerala):
        update_clock(t,time.time())
        save(t)


def initialize():
    if demo and not trips():
        seed_demo()
    for t in trips():
        # Only write a trip back if migration actually changed it. After the first
        # run this loop does no writes, so cold starts stay fast on serverless.
        before=json.dumps(t,sort_keys=True)
        # Trips from before the approval workflow were already open to tourists.
        t.setdefault("approval",APPROVED if t.get("status") in ("Active","Completed") else "Awaiting guide plan")
        for k,v in blank(t["name"],next(iter(agencies)),t["guide"],t["contact"]).items():
            t.setdefault(k,v)
        if t.get("demo") or t["code"]=="JAIPUR":
            if not demo:
                t["status"]="Cancelled"
                if t["guide_code"].startswith("GUIDE-"): t["guide_code"]=secrets.token_urlsafe(10)
        for s in t["stops"]:
            if "id" not in s: s.update(clean_stop(s["place"],s["at"]))
        deduplicate_stops(t)
        # Old help messages contained free-form coordinates and had no owner identifier.
        t["help_requests"]={k:v for k,v in t["help_requests"].items() if isinstance(v,dict)}
        t["alerts"]=t.get("alerts",[])[-HISTORY_LIMIT:]
        t["updates"]=t.get("updates",[])[-HISTORY_LIMIT:]
        t["history"]=t.get("history",[])[-HISTORY_LIMIT:]
        metrics=t.setdefault("metrics",{})
        metrics["voice"]=metrics.get("voice",[])[-HISTORY_LIMIT:]
        for event in metrics["voice"]:
            event.pop("transcript",None)
        t["next_update_index"]=max(
            t.get("next_update_index",0),
            len(t["alerts"]),
            max((event.get("index",0) for event in t["updates"]),default=0),
        )
        if json.dumps(t,sort_keys=True)!=before:
            save(t)


async def publish(t):
    async def notify(ws,user):
        if allowed(t,user):
            try:
                await asyncio.wait_for(ws.send_text("update"),2)
            except (TimeoutError,RuntimeError,OSError,WebSocketDisconnect):
                clients.pop(ws,None)
    await asyncio.gather(*(notify(ws,user) for ws,user in tuple(clients.items()) if allowed(t,user)))


def update_clock(t, now):
    previous=json.dumps([t["stops"],t["reminders"],t["help_requests"]])
    active=set()
    for s in t["stops"]:
        s["status"]="Completed" if now>=s["end"] else "Current" if now>=s["at"] else "Upcoming"
        if t["status"]!="Active": continue
        kind="reminder" if 0<s["at"]-now<=900 else "started" if s["status"]=="Current" else ""
        if not kind: continue
        key=f'{kind}/{s["id"]}/{s["at"]}'
        active.add(key)
        if not any(r["id"]==key for r in t["reminders"]):
            t["reminders"].append(dict(id=key,kind=kind,place=s["place"],at=s["at"],instructions=s["instructions"],
                                       recipients=list(t["people"]),delivered=[]))
    for r in t["reminders"]:
        if r["id"] in active:
            r["recipients"]=list(t["people"])
        r["active"]=r["id"] in active
    for req in t["help_requests"].values():
        if now-req["opened"]>86400 or t["status"] in ("Completed","Cancelled"): req.pop("location",None)
    return previous!=json.dumps([t["stops"],t["reminders"],t["help_requests"]])


async def scheduler():
    while True:
        for (code,) in list(execute("SELECT code FROM trips")):
            t=get(code)
            if update_clock(t,time.time()):
                save(t)
                await publish(t)
            await deliver(t["code"])
        await asyncio.sleep(15)


@asynccontextmanager
async def lifespan(app):
    initialize()
    # Serverless platforms (e.g. Vercel) freeze the process between requests, so a
    # long-running background loop cannot run there. Skip it when VERCEL is set.
    task=None
    if not os.getenv("VERCEL") and os.getenv("WISPER_SCHEDULER","1")!="0":
        task=asyncio.create_task(scheduler())
    yield
    if task:
        task.cancel()
        with suppress(asyncio.CancelledError): await task


app=FastAPI(lifespan=lifespan)
app.include_router(router)


# F4: security headers on every response (clickjacking + XSS defence-in-depth).
# Tokens live in sessionStorage and ride in the Authorization header, not cookies,
# so there is no CSRF surface; the CSP keeps scripts same-origin while allowing the
# data:/https: images and data:/blob: audio the app and map legitimately use.
SECURITY_HEADERS = {
    "Content-Security-Policy": (
        "default-src 'self'; script-src 'self'; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "img-src 'self' data: https:; media-src 'self' data: blob:; connect-src 'self'; "
        "font-src 'self' https://fonts.gstatic.com; object-src 'none'; base-uri 'self'; "
        "form-action 'self'; frame-ancestors 'none'"
    ),
    "X-Frame-Options": "DENY",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Permissions-Policy": "geolocation=(self), microphone=(self), camera=(), payment=()",
}


@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    for header, value in SECURITY_HEADERS.items():
        response.headers.setdefault(header, value)
    return response


@app.get("/api/config")
async def config():
    available=nlu_available()
    return {"demo":demo,"stt":available or bool(os.getenv("SARVAM_API_KEY")),"tts":available or bool(os.getenv("SARVAM_API_KEY")),"nlu":available,"assistant":available,"push":os.getenv("VAPID_PUBLIC_KEY",""),
            "realtime":not bool(os.getenv("VERCEL")),
            "map_tiles":os.getenv("MAP_TILE_URL") or "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            "map_attribution":os.getenv("MAP_TILE_ATTRIBUTION") or "© OpenStreetMap contributors"}


@app.post("/api/register")
async def register(body:dict, request:Request):
    role = body.get("role")
    name = body.get("name")
    if role not in ("agency", "guide", "tourist") or not isinstance(name, str) or not 1 <= len(name.strip()) <= 80:
        raise HTTPException(400, "Choose a role and enter a name of up to 80 characters")
    access_key = "WSP-" + secrets.token_urlsafe(24)
    if role == "agency":
        agency = name.strip() + " · " + secrets.token_hex(8)
        profile = dict(role=role, agency=agency, id=agency)
    else:
        invite = str(body.get("key", "")).strip()
        if invite.startswith("WSP-"):
            raise HTTPException(400, "Use your trip invitation code")
        session = await login(body, request)
        profile = authenticate(session["token"])
        execute("DELETE FROM sessions WHERE token=?", (digest(session["token"]),))
    execute("INSERT INTO registrations VALUES (?,?,?)", (digest(access_key), role, json.dumps(profile)))
    return {"key": access_key}


@app.post("/api/session")
async def login(body:dict, request:Request):
    source=request.client.host if request.client else "local"
    role=body.get("role")
    if role not in {"agency","guide","tourist"}: raise HTTPException(400,"Choose a dashboard")
    # F1: scope the brute-force bucket to source IP *and role*, so attacking one
    # login type cannot lock out valid users of another from the same IP/NAT.
    bkey=source+"|"+role
    now=time.monotonic()
    attempts=failures.pop(bkey,deque())
    while attempts and attempts[0]<now-60: attempts.popleft()
    if len(attempts)>=20:
        failures[bkey]=attempts
        raise HTTPException(429,"Too many unsuccessful attempts. Try again in one minute.")
    # A failure re-stores the bucket below; a success leaves it cleared.
    key=str(body.get("key","")).strip()
    if not key: raise HTTPException(400,"Enter your agency password or access code")
    if key.startswith("WSP-"):
        row = execute("SELECT data FROM registrations WHERE key_hash=? AND role=?", (digest(key),role)).fetchone()
        if row:
            profile = json.loads(row[0])
            if role != "agency":
                trip = get(profile["code"])
                if not trip or (role == "guide" and trip["guide_code"] != profile["credential"]) or (role == "tourist" and (trip["status"] == "Cancelled" or trip.get("approval") != APPROVED or profile["id"] not in trip["people"])):
                    raise HTTPException(403, "Trip access has ended")
            return {"token": issue(profile)}
    for agency,password in agencies.items():
        if role=="agency" and secrets.compare_digest(key.encode(),password.encode()):
            return {"token":issue(dict(role=role,agency=agency,id=agency))}
    candidates=[get(key.upper())] if role=="tourist" else trips()
    for t in candidates:
        if t is None: continue
        if role=="guide" and secrets.compare_digest(key.encode(),t["guide_code"].encode()):
            return {"token":issue(dict(role=role,code=t["code"],credential=key,id=t["guide"]))}
        if role=="tourist" and key.upper()==t["code"] and t["status"]!="Cancelled":
            if t.get("approval")!=APPROVED:
                raise HTTPException(403,"This trip opens for joining once the agency approves the guide's plan.")
            name=str(body.get("name","")).strip()[:80]
            if not name: raise HTTPException(400,"Enter your name")
            resume=str(body.get("resume",""))
            uid=next((i for i,p in t["people"].items() if resume and secrets.compare_digest(p.get("resume",""),digest(resume))),None)
            if not uid:
                # F2: cap travellers per trip so a leaked code cannot flood the roster.
                if len(t["people"])>=GROUP_SIZE_LIMIT:
                    raise HTTPException(403,"This trip has reached its traveller limit. Please contact your guide or agency.")
                uid=secrets.token_hex(12)
                resume=secrets.token_urlsafe(24)
                t["members"].append(name)
                t["people"][uid]={"resume":digest(resume)}
                notify(t,["guide","agency"],"join",f"{name} joined {t['name']}.")
            else:
                name=t["people"][uid]["name"]
            lang=body.get("language","en")
            t["people"][uid].update(name=name,language=lang if lang in LANGS else "en",phone=str(body.get("phone",""))[:30])
            update_clock(t,time.time())
            save(t)
            await publish(t)
            return {"token":issue(dict(role=role,code=t["code"],name=name,id=uid)),"resume":resume}
    attempts.append(now)
    failures[bkey]=attempts
    while len(failures)>MAX_LOGIN_CLIENTS:
        failures.popitem(last=False)
    raise HTTPException(403,"Code not recognized. Check your access details.")


@app.post("/api/logout")
async def logout(authorization:str=Header(default=""),user=Depends(identity)):
    execute("DELETE FROM sessions WHERE token=?",(digest(authorization.removeprefix("Bearer ")),))
    if user["role"]!="agency":
        t=get(user["code"])
        if user["role"]=="guide": t.pop("guide_subscription",None)
        else: t["people"][user["id"]].pop("subscription",None)
        save(t)
    return {"signed_out":True}


@app.get("/api/trips")
async def listing(user=Depends(identity)):
    if user["role"]!="agency":
        t=get(user["code"])
        return [visible(t,user)] if t else []
    return [visible(t,user) for t in trips() if allowed(t,user)]


CALL_LIMIT=30
TURN_LIMIT=200


def language_of(t, u, b):
    lang=b.get("language")
    if lang in LANGS: return lang
    return t.get("guide_language","en") if u["role"]=="guide" else t["people"].get(u["id"],{}).get("language","en")


def on_call(call, u):
    return u["role"]=="guide" or (u["role"]=="tourist" and call["tourist"]==u["id"])


def start_call(t, u, value, b):
    """A tourist calls the guide, or the guide calls a named tourist."""
    if u["role"]=="tourist":
        uid,name=u["id"],u["name"]
    else:
        uid=next((i for i,p in t["people"].items() if i==value or p.get("name","").casefold()==value.casefold()),None) or \
            next((i for i,p in t["people"].items() if value.casefold() in p.get("name","").casefold()),None)
        if not uid: raise HTTPException(404,"No traveller with that name on this trip")
        name=t["people"][uid].get("name","Traveller")
    for call in t["calls"].values():
        if call["tourist"]==uid and call["status"]!="ended":
            call.update(status="ended",ended=int(time.time()))
    call=dict(id=secrets.token_hex(8),tourist=uid,tourist_name=name,guide=t["guide"],started_by=u["role"],
              status="ringing",at=int(time.time()),languages={u["role"]:language_of(t,u,b)},turns=[])
    t["calls"][call["id"]]=call
    if len(t["calls"])>CALL_LIMIT:
        for old in sorted(t["calls"].values(),key=lambda c:c["at"])[:len(t["calls"])-CALL_LIMIT]:
            t["calls"].pop(old["id"],None)
    if u["role"]=="tourist":
        notify(t,["guide"],"call",f"{name} is calling you.")
    else:
        notify(t,["tourist:"+uid],"call",f"Your guide {t['guide']} is calling you.")


def change(t,op,value,b,u):
    uid=u["id"]
    update_text=None
    if op=="assign":
        t.pop("guide_subscription",None)
        t.update(guide=value,contact=str(b.get("contact",""))[:120],guide_code=secrets.token_urlsafe(10))
        if t.get("approval")!=APPROVED:
            notify(t,["guide"],"assignment",f"New assignment: {t['name']}. Plan the itinerary and submit it for approval.")
        else:
            notify(t,["guide"],"assignment",f"You are now the guide for {t['name']}.")
    elif op=="status":
        if value not in {"Active","Planning","Completed","Cancelled"}: raise HTTPException(400,"Invalid trip status")
        t["status"]=value
    elif op=="batch_proposal":
        items = b.get("items")
        if not isinstance(items, list) or not 1 <= len(items) <= 30 or not all(isinstance(i, dict) for i in items):
            raise HTTPException(400, "Review the new batch itinerary")
        stops = [clean_stop(i.get("place"), i.get("at"), i.get("minutes"), i.get("instructions", ""), i.get("kind", "Sightseeing")) for i in items]
        proposals = t.setdefault("batch_proposals", [])
        if len(proposals) >= 50:
            raise HTTPException(400, "Review pending batch plans first")
        try:
            if date.fromisoformat(b["start"]) > date.fromisoformat(b["end"]):
                raise ValueError()
        except (ValueError, TypeError, KeyError):
            raise HTTPException(400, "Check the batch dates") from None
        proposals.append(dict(id=secrets.token_hex(12), destination=value, items=sorted(stops, key=lambda i: i["at"]),
                              start=b.get("start"), end=b.get("end")))
    elif op=="approve":
        add_stops(t,b.get("items"))
        # Before approval the guide is still drafting; tourists hear about changes only afterwards.
        if t.get("approval")==APPROVED:
            t["status"]="Active"
            update_text="Itinerary updated"
    elif op=="plan":
        # Agency planning: stops stay a draft until the trip is made active.
        add_stops(t,b.get("items"))
        if t["status"]=="Active": update_text="Itinerary updated"
    elif op=="submit_plan":
        if t.get("approval")==APPROVED: raise HTTPException(400,"This plan is already approved")
        if not t["stops"]: raise HTTPException(400,"Add stops to the plan before submitting it")
        t.update(approval="Awaiting agency approval",plan_note=value if value!="submit" else "")
        notify(t,["agency"],"approval",f"{t['guide']} submitted the plan for {t['name']} ({len(t['stops'])} stops) for approval.")
    elif op=="approve_plan":
        if t.get("approval")==APPROVED: raise HTTPException(400,"This plan is already approved")
        if not t["stops"]: raise HTTPException(400,"The plan has no stops yet")
        t.update(approval=APPROVED,status="Active",approved_at=int(time.time()))
        notify(t,["guide"],"approved",f"The agency approved {t['name']}. Tourist joining code: {t['code']}.")
        notify(t,["agency"],"approved",f"{t['name']} is approved. Share joining code {t['code']} with the travellers.")
    elif op=="request_changes":
        if t.get("approval")==APPROVED: raise HTTPException(400,"This plan is already approved")
        t.update(approval="Changes requested",review_note=value)
        notify(t,["guide"],"changes",f"The agency asked for changes to {t['name']}: {value}")
    elif op=="call":
        start_call(t,u,value,b)
    elif op in ("answer","hangup"):
        call=t["calls"].get(value)
        if not call or not on_call(call,u): raise HTTPException(404,"Call unavailable")
        if op=="answer":
            if call["status"]!="ringing": raise HTTPException(400,"This call has ended")
            call["status"]="active"
            call["languages"][u["role"]]=language_of(t,u,b)
        elif call["status"]!="ended":
            call.update(status="ended",ended=int(time.time()))
    elif op=="rename":
        if len(value)>120: raise HTTPException(400,"Use a trip name of up to 120 characters")
        t["name"]=value
    elif op=="delay":
        if not value.isascii() or not value.isdigit() or not 0<int(value)<=1440: raise HTTPException(400,"Enter 1–1440 minutes")
        future=[s for s in t["stops"] if s["at"]>time.time()]
        if not future: raise HTTPException(400,"No upcoming stops")
        for s in future:
            s["at"]+=int(value)*60
            s["end"]+=int(value)*60
        update_text=f"Schedule delayed by {value} minutes"
        notify(t,["agency"],"delay",f"{t['guide']} delayed {t['name']} by {value} minutes.")
    elif op=="announce":
        update_text=value
        notify(t,["agency"],"announcement",f"{t['guide']} announced: {value}")
    elif op=="help":
        req=dict(name=u["name"],phone=t["people"][uid].get("phone",""),opened=int(time.time()),status="Open")
        req["detail"] = value
        # Every alert reaches the agency too; the location is still shared with the guide only.
        req["share_agency"] = True
        notify(t,["guide","agency"],"alert",f"Help alert: {u['name']} — {value}")
        loc=b.get("location")
        if loc is not None:
            if not isinstance(loc,list) or len(loc)!=2 or not all(type(v) in (int,float) for v in loc) or not (-90<=loc[0]<=90 and -180<=loc[1]<=180): raise HTTPException(400,"Invalid coordinates")
            req["location"]=loc
        t["help_requests"][uid]=req
    elif op in ("revoke","resolve"):
        req=t["help_requests"].get(uid if op=="revoke" else value)
        if req:
            req.pop("location",None)
            if op=="resolve":
                req.update(status="Resolved",resolved=int(time.time()),resolved_by=t["guide"])
                notify(t,["tourist:"+value],"resolved",f"{t['guide']} marked your help request resolved.")
                notify(t,["agency"],"resolved",f"{t['guide']} resolved the help request from {req['name']}.")
    elif op=="receipt":
        for update in t.get("updates",[]):
            if value=="Update "+str(update["index"]) and uid in update["recipients"] and uid not in update["delivered"]:
                update["delivered"].append(uid)
        for r in t["reminders"]:
            if r["id"]==value and uid in r["recipients"] and uid not in r["delivered"]: r["delivered"].append(uid)
        t["receipts"][uid]=dict(name=u["name"],message=value)
    elif op=="subscribe":
        sub=b.get("subscription")
        if not subscription_valid(sub): raise HTTPException(400,"Invalid push subscription")
        if u["role"]=="guide": t["guide_subscription"]=sub
        else: t["people"][uid]["subscription"]=sub
    elif op=="language":
        if value not in LANGS: raise HTTPException(400,"Unsupported language")
        if u["role"]=="guide": t["guide_language"]=value
        else: t["people"][uid]["language"]=value
    elif op=="feedback": t["metrics"]["feedback"][uid]=value=="positive"
    elif op=="attendance": t["metrics"]["attendance"][uid+"/"+str(b.get("stop",""))]=value
    elif op=="coordination":
        try: t["metrics"]["coordination"]={k:max(0,int(b[k])) for k in ("before","after")}
        except (ValueError,TypeError,KeyError): raise HTTPException(400,"Enter minutes as whole numbers")
    elif op=="voice":
        append_recent(t["metrics"]["voice"],dict(user=uid,language=b.get("language"),intent=b.get("intent"),at=int(time.time())))
    elif op=="conversation":
        t["conversations"][uid]={"languages":str(b.get("languages","")),"expires":int(time.time())+300 if value=="start" else 0}
    if update_text is not None:
        index=t.get("next_update_index",0)+1
        t["next_update_index"]=index
        append_recent(t["alerts"],update_text)
        append_recent(t.setdefault("updates",[]),dict(
            ready_after=0,index=index,text=update_text,recipients=list(t["people"]),delivered=[],at=int(time.time())))
    if op in {"approve","plan","rename","delay","status","assign","submit_plan","approve_plan","request_changes"}:
        append_recent(t["history"],dict(by=uid,action=op,description=value,at=int(time.time())))


@app.post("/api/action")
async def action(b:dict,user=Depends(identity)):
    throttle(user,"action")
    op=b.get("op")
    permissions={"agency":{"create","create_batch","assign","status","plan","rename","approve_plan","request_changes"},
                 "guide":{"batch_proposal","subscribe","approve","delay","announce","resolve","voice","conversation","feedback","coordination",
                          "submit_plan","call","answer","hangup","language"},
                 "tourist":{"subscribe","help","revoke","receipt","language","voice","conversation","feedback","attendance","call","answer","hangup"}}
    if op not in permissions[user["role"]]: raise HTTPException(403,"Unavailable for this role")
    value=str(b.get("value","")).strip()[:500]
    if not value: raise HTTPException(400,"Enter a value")
    rid=digest(user["id"]+"/"+user.get("code","")+"/"+str(b["requestId"])) if b.get("requestId") else None
    record=execute("SELECT code FROM requests WHERE id=?",(rid,)).fetchone() if rid else None
    if record:
        t=get(record[0])
        if not allowed(t,user): raise HTTPException(403,"Trip unavailable")
        return visible(t,user)
    source_trip = None
    if op=="create":
        destination=str(b.get("destination","")).strip()[:120]
        start,end=b.get("start",""),b.get("end","")
        try:
            if date.fromisoformat(start)>date.fromisoformat(end): raise ValueError()
        except (ValueError,TypeError): raise HTTPException(400,"Enter a valid date range")
        # A bare destination makes a poor trip name, so give it a descriptive one.
        name=value if value.casefold()!=destination.casefold() else trip_title(destination,start,end)
        t=blank(name[:120],user["agency"],str(b.get("guide","")).strip()[:80] or "Guide to be assigned",
                str(b.get("contact",""))[:120],destination,start)
        t.update(destination=destination,start=start,end=end)
        if b.get("items"):
            add_stops(t,b["items"])
    else:
        t=get(b.get("code"))
        if not t or not allowed(t,user): raise HTTPException(403,"Trip unavailable")
        if op == "create_batch":
            proposal = next((p for p in t.get("batch_proposals", []) if p["id"] == value), None)
            if not proposal:
                raise HTTPException(404, "Batch plan unavailable")
            source_trip = t
            source_trip["batch_proposals"].remove(proposal)
            t = blank(trip_title(proposal["destination"], proposal["start"], proposal["end"]), source_trip["agency"],
                      source_trip["guide"], source_trip["contact"], proposal["destination"], proposal["start"])
            # The agency creating a trip from the guide's proposal is its approval.
            t.update(destination=proposal["destination"], start=proposal["start"], end=proposal["end"],
                     stops=proposal["items"], status="Active", approval=APPROVED)
        else:
            change(t,op,value,b,user)
    update_clock(t,time.time())
    execute("BEGIN")
    try:
        if source_trip:
            save(source_trip)
        save(t)
        if rid: execute("INSERT INTO requests VALUES (?,?)",(rid,t["code"]))
        execute("COMMIT")
    except Exception:
        execute("ROLLBACK")
        raise
    if source_trip:
        await publish(source_trip)
    await publish(t)
    return visible(t,user)


@app.websocket("/live")
async def live(socket:WebSocket):
    await socket.accept()
    try:
        user=authenticate(await asyncio.wait_for(socket.receive_text(),8))
        clients[socket]=user
        await socket.send_text("connected")
        while True: await socket.receive_text()
    except (HTTPException,TimeoutError): await socket.close(code=1008)
    except WebSocketDisconnect: pass
    finally: clients.pop(socket,None)


@app.post("/api/trip-question")
def trip_question(body:dict, user=Depends(identity)):
    throttle(user,"ai")
    trip = get(user.get("code", ""))
    if not trip or not allowed(trip, user):
        raise HTTPException(403, "Trip unavailable")
    stops = [s for s in trip["stops"] if s["status"] in ("Current", "Upcoming", "Scheduled")]
    if not nlu_available() or not stops:
        raise HTTPException(503, "Trip detail unavailable")
    instruction = ("Classify the question. Choose place, time, instructions, or unavailable. "
                   "You are labeling a question, not answering it. Where do I meet the group means place. "
                   "When do we leave means time. What should I do there means instructions. "
                   "Use unavailable for unrelated questions.")
    question=str(body.get("q",""))[:2000]
    result=gemini_json(instruction+" Return a JSON object with a field property.",question)
    if not isinstance(result,dict) or result.get("field") not in ("place","time","instructions"):
        return {"available":False}
    result=result["field"]
    stop = stops[0]
    return {"available":True, "field":result, "value":stop.get("at" if result=="time" else result)}


cached_announcement = lru_cache(maxsize=512)(
    lambda code, revision, text, target: gemini_translate(text, "en", target))


@app.post("/api/translate")
def translate(body:dict,user=Depends(identity)):
    throttle(user,"ai")
    if body.get("source") not in LANGS or body.get("target") not in LANGS or not isinstance(body.get("q"),str) or not 0<len(body["q"])<=2000: raise HTTPException(400,"Check the language and phrase")
    if body["source"] == body["target"]:
        return body["q"]
    index = body.get("announcement")
    if type(index) is int and user["role"] == "tourist" and body["source"] == "en":
        trip = get(user["code"])
        event=next((event for event in trip.get("updates",[]) if event["index"]==index),None) if trip else None
        if event and event["text"]==body["q"]:
            return cached_announcement(trip["code"], index, body["q"], body["target"])
    return gemini_translate(body["q"], body["source"], body["target"])

@app.post("/api/call-say")
async def call_say(body:dict, user=Depends(identity)):
    """One spoken turn on a guide–tourist call, translated into the listener's language."""
    throttle(user,"ai")
    if user["role"] not in ("guide","tourist"): raise HTTPException(403,"Calls are between guides and tourists")
    text=body.get("text")
    if not isinstance(text,str) or not 0<len(text.strip())<=1000: raise HTTPException(400,"Say a shorter sentence")
    t=get(user["code"])
    call=t["calls"].get(body.get("call")) if t else None
    if not call or not on_call(call,user): raise HTTPException(404,"Call unavailable")
    if call["status"]!="active": raise HTTPException(400,"The call is not connected")
    speaker=user["role"]
    listener="tourist" if speaker=="guide" else "guide"
    source=language_of(t,user,body)
    call["languages"][speaker]=source
    target=call["languages"].get(listener) or (t.get("guide_language","en") if listener=="guide"
                                              else t["people"].get(call["tourist"],{}).get("language","en"))
    translation=text.strip()
    translated=source==target
    if not translated and nlu_available():
        with suppress(HTTPException):
            translation=await asyncio.to_thread(gemini_translate,text.strip(),source,target)
            translated=True
    turn=dict(id=secrets.token_hex(6),speaker=speaker,name=t["guide"] if speaker=="guide" else call["tourist_name"],
              text=text.strip(),language=source,translation=translation,target=target,translated=translated,at=int(time.time()))
    # Re-read the trip so a translation delay cannot overwrite changes saved meanwhile.
    t=get(user["code"])
    call=t["calls"].get(body.get("call"))
    if not call or call["status"]!="active": raise HTTPException(400,"The call has ended")
    call["languages"][speaker]=source
    call["turns"].append(turn)
    del call["turns"][:-TURN_LIMIT]
    save(t)
    await publish(t)
    return turn


# Absolute path so the static mount works regardless of the process working
# directory (Vercel invokes the function from a different CWD).
STATIC_DIR=os.path.join(os.path.dirname(os.path.abspath(__file__)),"static")


@app.get("/")
async def landing():
    # The welcome/landing page is the starting point; the app lives at /app.
    return FileResponse(os.path.join(STATIC_DIR,"welcome.html"))


@app.get("/app")
async def application():
    return FileResponse(os.path.join(STATIC_DIR,"index.html"))


# On Vercel the static assets are served by the CDN (see vercel.json) and the
# directory may not ship with the function bundle, so only mount it when present.
if os.path.isdir(STATIC_DIR):
    app.mount("/",StaticFiles(directory=STATIC_DIR,html=True))
