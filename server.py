import asyncio
from functools import lru_cache
import html
import json
import os
import secrets
import time
import urllib.request
from collections import defaultdict, deque
from contextlib import asynccontextmanager, suppress
from datetime import date
from fastapi import Depends, FastAPI, Header, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.staticfiles import StaticFiles
from access import allowed, authenticate, identity, visible
from push import deliver, subscription_valid
from providers import ollama_chat, AI_PROVIDER, nlu_available, ollama_translate, router
from storage import digest, execute, get, issue, save, trips

LANGS = {"en","hi","pa","ta","te","kn","mr","bn"}
agencies = json.loads(os.getenv("AGENCY_ACCOUNTS") or "{}") or {"Wisper": os.getenv("AGENCY_PASSWORD") or "demo"}
demo = not (os.getenv("AGENCY_PASSWORD") or os.getenv("AGENCY_ACCOUNTS"))
clients = {}
failures = defaultdict(deque)


def blank(name, agency, guide, contact):
    code = secrets.token_hex(3).upper()
    while get(code):
        code = secrets.token_hex(3).upper()
    return dict(name=name, agency=agency, code=code, guide=guide, contact=contact,
                guide_code=secrets.token_urlsafe(10), destination="", start="", end="", status="Planning",
                stops=[], members=[], people={}, alerts=[], help_requests={}, receipts={}, history=[],
                reminders=[], metrics={"feedback":{}, "voice":[], "coordination":{}, "attendance":{}}, conversations={})


def clean_stop(place, at, minutes=45, instructions="", kind="Sightseeing"):
    if not isinstance(place,str) or not place.strip() or len(place)>500:
        raise HTTPException(400,"Enter a meeting point")
    if type(at) is not int or not 0<at<4102444800 or type(minutes) is not int or not 1<=minutes<=1440:
        raise HTTPException(400,"Check the time and duration of each stop")
    return dict(id=secrets.token_hex(8),place=place.strip(),at=at,end=at+minutes*60,
                instructions=str(instructions)[:500],kind=str(kind)[:60],status="Upcoming")


def initialize():
    if not trips():
        t=blank("Jaipur heritage trail",next(iter(agencies)),"Aditi Sharma","+91 00000 00000 (demo)")
        t.update(code="JAIPUR",destination="Jaipur",status="Active",members=["Meera","Arjun","Simran"])
        start=int(time.time()//60*60)+1800
        for minutes,place in [(0,"Amber Fort · main gate"),(120,"City Palace · courtyard"),(1440,"Hawa Mahal · entrance"),(1620,"Johari Bazaar · south gate")]:
            t["stops"].append(clean_stop(place,start+minutes*60))
        save(t)
    for t in trips():
        for k,v in blank(t["name"],next(iter(agencies)),t["guide"],t["contact"]).items():
            t.setdefault(k,v)
        if t["code"]=="JAIPUR":
            t["destination"]=t["destination"] or "Jaipur"
            if t["stops"] and t["status"]=="Planning": t["status"]="Active"
            if demo and not any(e.get("action")=="assign" for e in t["history"]): t["guide_code"]="GUIDE-JAIPUR"
            elif not demo and t["guide_code"]=="GUIDE-JAIPUR": t["guide_code"]=secrets.token_urlsafe(10)
        for s in t["stops"]:
            if "id" not in s: s.update(clean_stop(s["place"],s["at"]))
        # Old help messages contained free-form coordinates and had no owner identifier.
        t["help_requests"]={k:v for k,v in t["help_requests"].items() if isinstance(v,dict)}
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
    task=asyncio.create_task(scheduler())
    yield
    task.cancel()
    with suppress(asyncio.CancelledError): await task


app=FastAPI(lifespan=lifespan)
app.include_router(router)


@app.get("/api/config")
async def config():
    return {"demo":demo,"stt":bool(os.getenv("STT_API_KEY")),"tts":bool(os.getenv("TTS_API_KEY")),"nlu":nlu_available(),"assistant":AI_PROVIDER=="ollama","push":os.getenv("VAPID_PUBLIC_KEY","")}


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
    attempts=failures[request.client.host if request.client else "local"]
    now=time.monotonic()
    while attempts and attempts[0]<now-60: attempts.popleft()
    if len(attempts)>=20: raise HTTPException(429,"Too many unsuccessful attempts. Try again in one minute.")
    role=body.get("role")
    key=str(body.get("key","")).strip()
    if key.startswith("WSP-"):
        row = execute("SELECT data FROM registrations WHERE key_hash=? AND role=?", (digest(key),role)).fetchone()
        if row:
            profile = json.loads(row[0])
            if role != "agency":
                trip = get(profile["code"])
                if not trip or (role == "guide" and trip["guide_code"] != profile["credential"]) or (role == "tourist" and (trip["status"] == "Cancelled" or profile["id"] not in trip["people"])):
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
            name=str(body.get("name","")).strip()[:80]
            if not name: raise HTTPException(400,"Enter your name")
            resume=str(body.get("resume",""))
            uid=next((i for i,p in t["people"].items() if resume and secrets.compare_digest(p.get("resume",""),digest(resume))),None)
            if not uid:
                uid=secrets.token_hex(12)
                resume=secrets.token_urlsafe(24)
                t["members"].append(name)
                t["people"][uid]={"resume":digest(resume)}
            else:
                name=t["people"][uid]["name"]
            lang=body.get("language","en")
            t["people"][uid].update(name=name,language=lang if lang in LANGS else "en",phone=str(body.get("phone",""))[:30])
            update_clock(t,time.time())
            save(t)
            await publish(t)
            return {"token":issue(dict(role=role,code=t["code"],name=name,id=uid)),"resume":resume}
    attempts.append(now)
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


def change(t,op,value,b,u):
    uid=u["id"]
    if op=="assign":
        t.pop("guide_subscription",None)
        t.update(guide=value,contact=str(b.get("contact",""))[:120],guide_code=secrets.token_urlsafe(10))
    elif op=="status":
        if value not in {"Active","Planning","Completed","Cancelled"}: raise HTTPException(400,"Invalid trip status")
        t["status"]=value
    elif op=="approve":
        items=b.get("items")
        if not isinstance(items,list) or not 1<=len(items)<=100: raise HTTPException(400,"Review the proposed stops")
        stops=[clean_stop(s.get("place"),s.get("at"),s.get("minutes",45),s.get("instructions",""),s.get("kind","Sightseeing")) for s in items if isinstance(s,dict)]
        if len(stops)!=len(items): raise HTTPException(400,"Invalid stop")
        t["stops"]=sorted(t["stops"]+stops,key=lambda s:s["at"])
        t["status"]="Active"
        t["alerts"].append("Itinerary updated")
    elif op=="delay":
        if not value.isascii() or not value.isdigit() or not 0<int(value)<=1440: raise HTTPException(400,"Enter 1–1440 minutes")
        future=[s for s in t["stops"] if s["at"]>time.time()]
        if not future: raise HTTPException(400,"No upcoming stops")
        for s in future:
            s["at"]+=int(value)*60
            s["end"]+=int(value)*60
        t["alerts"].append(f"Schedule delayed by {value} minutes")
    elif op=="announce": t["alerts"].append(value)
    elif op=="help":
        req=dict(name=u["name"],phone=t["people"][uid].get("phone",""),opened=int(time.time()),status="Open")
        loc=b.get("location")
        if loc is not None:
            if not isinstance(loc,list) or len(loc)!=2 or not all(type(v) in (int,float) for v in loc) or not (-90<=loc[0]<=90 and -180<=loc[1]<=180): raise HTTPException(400,"Invalid coordinates")
            req["location"]=loc
        t["help_requests"][uid]=req
    elif op in ("revoke","resolve"):
        req=t["help_requests"].get(uid if op=="revoke" else value)
        if req:
            req.pop("location",None)
            if op=="resolve": req.update(status="Resolved",resolved=int(time.time()),resolved_by=t["guide"])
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
        t["people"][uid]["language"]=value
    elif op=="feedback": t["metrics"]["feedback"][uid]=value=="positive"
    elif op=="attendance": t["metrics"]["attendance"][uid+"/"+str(b.get("stop",""))]=value
    elif op=="coordination":
        try: t["metrics"]["coordination"]={k:max(0,int(b[k])) for k in ("before","after")}
        except (ValueError,TypeError,KeyError): raise HTTPException(400,"Enter minutes as whole numbers")
    elif op=="voice":
        t["metrics"]["voice"].append(dict(user=uid,transcript=value,language=b.get("language"),intent=b.get("intent"),at=int(time.time())))
    elif op=="conversation":
        t["conversations"][uid]={"languages":str(b.get("languages","")),"expires":int(time.time())+300 if value=="start" else 0}
    if op in {"approve","delay","announce"}:
        t.setdefault("updates",[]).append(dict(ready_after=time.time()+65 if AI_PROVIDER=="ollama" else 0,index=len(t["alerts"]),text=t["alerts"][-1],recipients=list(t["people"]),delivered=[],at=int(time.time())))
    if op in {"approve","delay","status","assign"}: t["history"].append(dict(by=uid,action=op,description=value,at=int(time.time())))


@app.post("/api/action")
async def action(b:dict,user=Depends(identity)):
    op=b.get("op")
    permissions={"agency":{"create","assign","status"},"guide":{"subscribe","approve","delay","announce","resolve","voice","conversation","feedback","coordination"},"tourist":{"subscribe","help","revoke","receipt","language","voice","conversation","feedback","attendance"}}
    if op not in permissions[user["role"]]: raise HTTPException(403,"Unavailable for this role")
    value=str(b.get("value","")).strip()[:500]
    if not value: raise HTTPException(400,"Enter a value")
    rid=digest(user["id"]+"/"+user.get("code","")+"/"+str(b["requestId"])) if b.get("requestId") else None
    record=execute("SELECT code FROM requests WHERE id=?",(rid,)).fetchone() if rid else None
    if record:
        t=get(record[0])
        if not allowed(t,user): raise HTTPException(403,"Trip unavailable")
        return visible(t,user)
    if op=="create":
        t=blank(value,user["agency"],str(b.get("guide","")),str(b.get("contact","")))
        t.update(destination=str(b.get("destination","")),start=b.get("start",""),end=b.get("end",""))
        try:
            if date.fromisoformat(t["start"])>date.fromisoformat(t["end"]): raise ValueError()
        except (ValueError,TypeError): raise HTTPException(400,"Enter a valid date range")
    else:
        t=get(b.get("code"))
        if not t or not allowed(t,user): raise HTTPException(403,"Trip unavailable")
        change(t,op,value,b,user)
    update_clock(t,time.time())
    execute("BEGIN")
    try:
        save(t)
        if rid: execute("INSERT INTO requests VALUES (?,?)",(rid,t["code"]))
        execute("COMMIT")
    except Exception:
        execute("ROLLBACK")
        raise
    if AI_PROVIDER == "ollama" and op in ("approve","delay","announce") and t.get("updates"):
        event = t["updates"][-1]
        targets = {t["people"][uid].get("language","en") for uid in event["recipients"]} - {"en"}
        async def prepare(target):
            try:
                return target, await asyncio.to_thread(cached_announcement, t["code"], event["index"], event["text"], target)
            except HTTPException:
                return target, event["text"]
        translations = dict(await asyncio.gather(*(prepare(target) for target in targets)))
        t = get(t["code"])
        for update in t["updates"]:
            if update["index"] == event["index"]:
                update["ready_after"] = 0
                update["translations"] = translations
        save(t)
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
    trip = get(user.get("code", ""))
    if not trip or not allowed(trip, user):
        raise HTTPException(403, "Trip unavailable")
    stops = [s for s in trip["stops"] if s["status"] in ("Current", "Upcoming", "Scheduled")]
    if AI_PROVIDER != "ollama" or not stops:
        raise HTTPException(503, "Trip detail unavailable")
    result = ollama_chat("Classify the question. Choose place, time, instructions, or unavailable. "
                         "You are labeling a question, not answering it. Where do I meet the group means place. When do we leave means time. What should I do there means instructions. Use unavailable for unrelated questions.",
                         str(body.get("q",""))[:2000], {"type":"string","enum":["place","time","instructions","unavailable"]}, 64)
    if result not in ("place","time","instructions"):
        return {"available":False}
    stop = stops[0]
    return {"available":True, "field":result, "value":stop.get("at" if result=="time" else result)}


cached_announcement = lru_cache(maxsize=512)(
    lambda code, revision, text, target: ollama_translate(text, "en", target))


@app.post("/api/translate")
def translate(body:dict,user=Depends(identity)):
    if body.get("source") not in LANGS or body.get("target") not in LANGS or not isinstance(body.get("q"),str) or not 0<len(body["q"])<=2000: raise HTTPException(400,"Check the language and phrase")
    if body["source"] == body["target"]:
        return body["q"]
    if AI_PROVIDER == "ollama":
        index = body.get("announcement")
        if type(index) is int and user["role"] == "tourist" and body["source"] == "en":
            trip = get(user["code"])
            if trip and 0 < index <= len(trip["alerts"]) and trip["alerts"][index-1] == body["q"]:
                return cached_announcement(trip["code"], index, body["q"], body["target"])
        return ollama_translate(body["q"], body["source"], body["target"])
    key=os.getenv("TRANSLATION_API_KEY")
    if not key: raise HTTPException(503,"Translation key not set")
    payload=json.dumps({k:body[k] for k in ("q","source","target")} | {"format":"text"}).encode()
    request=urllib.request.Request("https://translation.googleapis.com/language/translate/v2",data=payload,headers={"Content-Type":"application/json","X-Goog-Api-Key":key})
    try:
        with urllib.request.urlopen(request,timeout=10) as result:
            return html.unescape(json.load(result)["data"]["translations"][0]["translatedText"])
    except (OSError,ValueError,KeyError,IndexError): raise HTTPException(503,"Translation unavailable")

app.mount("/",StaticFiles(directory="static",html=True))
