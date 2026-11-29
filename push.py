import asyncio
import json
import logging
import os
import time
from urllib.parse import urlsplit

from fastapi import HTTPException
from pywebpush import WebPushException
from storage import get, save

logger = logging.getLogger(__name__)
SEND_BATCH_SIZE = 10


def subscription_valid(sub):
    if not isinstance(sub,dict) or not isinstance(sub.get("endpoint"),str): return False
    url=urlsplit(sub["endpoint"])
    trusted=("fcm.googleapis.com","updates.push.services.mozilla.com","push.apple.com","notify.windows.com")
    return url.scheme=="https" and url.netloc==url.hostname and any(url.hostname==h or url.hostname.endswith("."+h) for h in trusted) and all(isinstance(sub.get("keys",{}).get(k),str) for k in ("auth","p256dh"))


def send(sub,text,key):
    from pywebpush import webpush
    webpush(subscription_info=sub,data=json.dumps({"text":text,"id":key}),vapid_private_key=os.environ["VAPID_PRIVATE_KEY"],vapid_claims={"sub":os.environ["VAPID_SUBJECT"]},ttl=60,timeout=5)


async def send_batch(code, kind, messages):
    for offset in range(0,len(messages),SEND_BATCH_SIZE):
        batch=messages[offset:offset+SEND_BATCH_SIZE]
        latest=get(code)
        if kind=="help" and latest.get("guide_subscription")!=batch[0][1]:
            break
        if kind=="reminder":
            if not any(r["id"]==batch[0][4] and r["active"] for r in latest["reminders"]):
                break
        if kind!="help":
            batch=[message for message in batch
                   if latest["people"].get(message[0],{}).get("subscription")==message[1]]
            if not batch: continue

        async def send_one(uid,sub,text,key,reference):
            try:
                await asyncio.to_thread(send,sub,text,key)
                return uid,sub,reference,True,False
            except WebPushException as error:
                status=getattr(error.response,"status_code",None)
                expired=status in {404,410}
                logger.warning("Push send failed: trip=%s kind=%s status=%s",code,kind,status)
                return uid,sub,reference,False,expired
            except Exception as error:
                logger.warning("Push send failed: trip=%s kind=%s error=%s",code,kind,type(error).__name__)
                return uid,sub,reference,False,False

        results=await asyncio.gather(*(send_one(*message) for message in batch))
        latest=get(code)
        changed=False
        for uid,sub,reference,sent,expired in results:
            if kind=="help":
                req=latest["help_requests"].get(uid)
                if expired and latest.get("guide_subscription")==sub:
                    latest.pop("guide_subscription",None)
                    changed=True
                if sent and req and req["opened"]==reference:
                    req["pushed"]=True
                    changed=True
            else:
                person=latest["people"].get(uid,{})
                if expired and person.get("subscription")==sub:
                    person.pop("subscription",None)
                    changed=True
                if kind=="update":
                    event=next((e for e in latest.get("updates",[]) if e["index"]==reference),None)
                    if sent and event and uid not in event.get("pushed",[]):
                        event.setdefault("pushed",[]).append(uid)
                        changed=True
                else:
                    reminder=next((r for r in latest["reminders"] if r["id"]==reference),None)
                    if sent and reminder and uid not in reminder.get("pushed",[]):
                        reminder.setdefault("pushed",[]).append(uid)
                        changed=True
        if changed:
            save(latest)


async def deliver(code):
    if not all(os.getenv(k) for k in ("VAPID_PRIVATE_KEY","VAPID_SUBJECT","VAPID_PUBLIC_KEY")): return
    t=get(code)
    if not t: return
    prefix={"en":"Meet at","hi":"यहाँ मिलें","ta":"இங்கே சந்திக்கவும்","te":"ఇక్కడ కలవండి","kn":"ಇಲ್ಲಿ ಭೇಟಿಯಾಗಿ","bn":"এখানে দেখা করুন","mr":"येथे भेटा","pa":"ਇੱਥੇ ਮਿਲੋ"}
    help_messages=[]
    for uid,req in t["help_requests"].items():
        sub=t.get("guide_subscription")
        if req["status"]=="Open" and not req.get("pushed") and sub:
            help_messages.append((uid,sub,"A traveller needs help. Open the guide dashboard.",uid,req["opened"]))
    if help_messages:
        await send_batch(code,"help",help_messages)
        t=get(code)
    for event in tuple(t.get("updates",[])):
        if event.get("ready_after",0)>time.time() or time.time()-event["at"]>900: continue
        messages=[]
        for uid in event["recipients"]:
            person=t["people"].get(uid,{})
            if person.get("subscription") and uid not in event.get("pushed",[]) and uid not in event["delivered"]:
                messages.append((uid,person["subscription"],
                                 event.get("translations",{}).get(person["language"],event["text"]),
                                 "update-"+str(event["index"]),event["index"]))
        if messages:
            await send_batch(code,"update",messages)
            t=get(code)
    for reminder in tuple(t["reminders"]):
        if not reminder["active"]: continue
        messages=[]
        for uid in reminder["recipients"]:
            person=t["people"].get(uid,{})
            if person.get("subscription") and uid not in reminder.get("pushed",[]) and uid not in reminder["delivered"]:
                text=prefix.get(person["language"],"Meet at")+" "+reminder["place"]+" · "+reminder["instructions"]
                messages.append((uid,person["subscription"],text,reminder["id"],reminder["id"]))
        if messages:
            await send_batch(code,"reminder",messages)
            t=get(code)
