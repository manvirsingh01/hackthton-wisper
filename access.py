import json
import time
from fastapi import Header, HTTPException
from storage import execute, digest, get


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
        shared = {uid: req for uid, req in t["help_requests"].items() if req.get("share_agency")}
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
