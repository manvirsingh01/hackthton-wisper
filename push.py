import asyncio
import json
import os
import time
from urllib.parse import urlsplit
from fastapi import HTTPException
from storage import get, save

def subscription_valid(sub):
    if not isinstance(sub,dict) or not isinstance(sub.get("endpoint"),str): return False
    url=urlsplit(sub["endpoint"])
    trusted=("fcm.googleapis.com","updates.push.services.mozilla.com","push.apple.com","notify.windows.com")
    return url.scheme=="https" and url.netloc==url.hostname and any(url.hostname==h or url.hostname.endswith("."+h) for h in trusted) and all(isinstance(sub.get("keys",{}).get(k),str) for k in ("auth","p256dh"))


def send(sub,text,key):
    from pywebpush import webpush
    webpush(subscription_info=sub,data=json.dumps({"text":text,"id":key}),vapid_private_key=os.environ["VAPID_PRIVATE_KEY"],vapid_claims={"sub":os.environ["VAPID_SUBJECT"]},ttl=60,timeout=5)


async def deliver(code):
    if not all(os.getenv(k) for k in ("VAPID_PRIVATE_KEY","VAPID_SUBJECT","VAPID_PUBLIC_KEY")): return
    t=get(code)
    prefix={"en":"Meet at","hi":"यहाँ मिलें","ta":"இங்கே சந்திக்கவும்","te":"ఇక్కడ కలవండి","kn":"ಇಲ್ಲಿ ಭೇಟಿಯಾಗಿ","bn":"এখানে দেখা করুন","mr":"येथे भेटा","pa":"ਇੱਥੇ ਮਿਲੋ"}
    for uid,req in t["help_requests"].items():
        if req["status"]!="Open" or req.get("pushed") or not t.get("guide_subscription"): continue
        try: await asyncio.to_thread(send,t["guide_subscription"],"A traveller needs help. Open the guide dashboard.",uid)
        except Exception: continue
        latest=get(code)
        found=latest["help_requests"].get(uid)
        if found and req["opened"]==found["opened"]:
            found["pushed"]=True
            save(latest)
    for event in t.get("updates",[]):
        if event.get("ready_after",0)>time.time() or time.time()-event["at"]>900: continue
        for uid in event["recipients"]:
            person=t["people"].get(uid,{})
            if not person.get("subscription") or uid in event.get("pushed",[]) or uid in event["delivered"]: continue
            labels={"en":"Group update","hi":"समूह सूचना","pa":"ਸਮੂਹ ਸੁਨੇਹਾ","ta":"குழு அறிவிப்பு","te":"బృంద సమాచారం","kn":"ಗುಂಪಿನ ಮಾಹಿತಿ","mr":"गट सूचना","bn":"দলের খবর"}
            try: await asyncio.to_thread(send,person["subscription"],event.get("translations",{}).get(person["language"],event["text"]),"update-"+str(event["index"]))
            except Exception: continue
            latest=get(code)
            for e in latest.get("updates",[]):
                if e["index"]==event["index"]: e.setdefault("pushed",[]).append(uid)
            save(latest)
    for r in t["reminders"]:
        if not r["active"]: continue
        for uid in r["recipients"]:
            p=t["people"].get(uid,{})
            if not p.get("subscription") or uid in r.get("pushed",[]) or uid in r["delivered"]: continue
            current=get(code)
            live=next((x for x in current["reminders"] if x["id"]==r["id"] and x["active"]),None)
            if not live: break
            try:
                await asyncio.to_thread(send,p["subscription"],prefix.get(p["language"],"Meet at")+" "+r["place"]+" · "+r["instructions"],r["id"])
            except Exception:
                continue
            current=get(code)
            for x in current["reminders"]:
                if x["id"]==r["id"]: x.setdefault("pushed",[]).append(uid)
            save(current)
