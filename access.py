import json
import os
import time
from collections import OrderedDict, deque
from fastapi import Header, HTTPException
from storage import execute, digest, get


# --- Abuse protection: in-memory per-identity rate limiting (F3/F5) ---------
# Each category maps to (max requests, window seconds). Generous enough for
# normal use and the demo, strict enough to stop floods and runaway AI cost.
def _limit(name, default):
    try:
        value = int(os.getenv(name, ""))
        return value if value > 0 else default
    except ValueError:
        return default


RATE_LIMITS = {
    "action": (_limit("RATE_ACTION_PER_MIN", 120), 60),   # trip mutations / reads
    "ai": (_limit("RATE_AI_PER_MIN", 40), 60),            # Gemini/Sarvam-backed calls (cost control)
    "geocode": (_limit("RATE_GEOCODE_PER_MIN", 40), 60),  # map lookups (shared OSM lock)
}
_rate_buckets = OrderedDict()
MAX_RATE_KEYS = 20000


def rate_limit(key, category):
    """Token-bucket limiter. Raises 429 when the identity exceeds its budget."""
    cap, window = RATE_LIMITS[category]
    now = time.monotonic()
    hits = _rate_buckets.pop(key, None) or deque()
    while hits and hits[0] <= now - window:
        hits.popleft()
    if len(hits) >= cap:
        _rate_buckets[key] = hits
        raise HTTPException(429, "Too many requests. Please slow down and try again shortly.")
    hits.append(now)
    _rate_buckets[key] = hits
    while len(_rate_buckets) > MAX_RATE_KEYS:
        _rate_buckets.popitem(last=False)


def throttle(user, category):
    rate_limit(category + ":" + str(user.get("id", "")) + "/" + str(user.get("code", "")), category)


def authenticate(token):
    row = execute("SELECT data FROM sessions WHERE token=? AND expires>?", (digest(token), int(time.time()))).fetchone()
    if not row:
        raise HTTPException(401, "Please sign in again")
    user = json.loads(row[0])
    if user["role"] in {"guide", "tourist"}:
        trip = get(user["code"])
        if not trip:
            raise HTTPException(401, "Trip access has ended")
        if user["role"] == "guide" and trip["guide_code"] != user["credential"]:
            raise HTTPException(401, "Guide assignment has changed")
        if user["role"] == "tourist" and trip["status"] == "Cancelled":
            raise HTTPException(401, "Trip access has ended")
    return user


async def identity(authorization: str = Header(default="")):
    return authenticate(authorization.removeprefix("Bearer "))


def allowed(t, u):
    if u["role"] == "agency":
        return t["agency"] == u["agency"]
    return t["code"] == u["code"]


def visible(t, u):
    public = ("name","code","guide","contact","destination","start","end","status","stops","alerts")
    data = {k:t[k] for k in public}
    data["member_count"] = len(t["members"])
    approved = t.get("approval", "Approved") == "Approved"
    data.update(approval=t.get("approval", "Approved"), plan_note=t.get("plan_note", ""), review_note=t.get("review_note", ""),
                tourist_code=t["code"] if approved else None)
    audience = {"agency"} if u["role"] == "agency" else {"guide"} if u["role"] == "guide" else {"tourists", "tourist:" + u["id"]}
    data["events"] = [e for e in t.get("events", []) if audience & set(e["audience"])][-50:]
    calls = sorted(t.get("calls", {}).values(), key=lambda c: c["at"])
    if u["role"] == "guide":
        data["calls"] = calls[-10:]
        data["travellers"] = [{"id": i, "name": p.get("name", ""), "language": p.get("language", "en")} for i, p in t["people"].items()]
    elif u["role"] == "tourist":
        data["calls"] = [c for c in calls if c["tourist"] == u["id"]][-5:]
    data["guide_language"] = t.get("guide_language", "en")
    if u["role"] == "tourist":
        uid = u["id"]
        language = t["people"][uid].get("language","en")
        data["notifications_enabled"] = bool(t["people"][uid].get("subscription"))
        data["localized_updates"] = {u["index"]:u["translations"][language] for u in t.get("updates",[]) if language in u.get("translations",{}) and uid in u["recipients"]}
        data["update_texts"] = {u["index"]:u["text"] for u in t.get("updates",[]) if uid in u["recipients"]}
        data["pending_updates"]=[u["index"] for u in t.get("updates",[]) if u.get("ready_after",0)<=time.time() and uid in u["recipients"] and uid not in u["delivered"]]
        data["my_help"] = t["help_requests"].get(uid)
        data["reminders"] = [dict(r, delivered=uid in r["delivered"]) for r in t["reminders"] if uid in r["recipients"]]
        for r in data["reminders"]:
            del r["recipients"]
            r.pop("pushed",None)
        return data
    data["batch_proposals"] = t.get("batch_proposals", [])
    data.update(members=t["members"],history=t["history"],receipts=t["receipts"],metrics=metrics(t))
    if u["role"] == "guide":
        data["notifications_enabled"] = bool(t.get("guide_subscription"))
        data["help_requests"] = t["help_requests"]
    else:
        # The agency sees every alert, but a shared location stays with the guide.
        shared = {uid: {k: v for k, v in req.items() if k != "location"}
                  for uid, req in t["help_requests"].items() if req.get("share_agency")}
        if shared:
            data["help_requests"] = shared
        data["guide_code"] = t["guide_code"]
    return data

def metrics(t):
    m=t["metrics"]
    def percent(n,total):
        return f"{100*n/total:.0f}%" if total else "Awaiting data"
    deliveries=t["reminders"]+t.get("updates",[])
    votes=list(m["feedback"].values())
    voice=m["voice"]
    before=m["coordination"].get("before",0)
    attendance=list(m["attendance"].values())
    return {
        "Coordination time saved":percent(before-m["coordination"].get("after",0),before),
        "Late or missed arrivals":percent(sum(v!="on time" for v in attendance),len(attendance)),
        "Reminders and updates confirmed":percent(sum(len(r["delivered"]) for r in deliveries),sum(len(r["recipients"]) for r in deliveries)),
        "Voice intents recognized":percent(sum(v["intent"]!="unrecognized" for v in voice),len(voice)),
        "Positive feedback":percent(sum(votes),len(votes))
    }
