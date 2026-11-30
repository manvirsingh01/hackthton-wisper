"""Run with python -m unittest discover -s tests (requires httpx)."""
import os
import tempfile
import time
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient


class Workflows(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp=tempfile.TemporaryDirectory()
        cls.env=patch.dict(os.environ,{"DATABASE_URL":"","WISPER_DB":cls.temp.name+"/test.sqlite",
                                      "AGENCY_ACCOUNTS":'{"A":"alpha","B":"beta"}',"GEMINI_API_KEY":""})
        cls.env.start()
        from server import app
        cls.client=TestClient(app)
        cls.client.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client.__exit__(None,None,None)
        from storage import db
        db.close()
        cls.env.stop()
        cls.temp.cleanup()

    def login(self,role,key,name="Guest"):
        response=self.client.post("/api/session",json=dict(role=role,key=key,name=name))
        self.assertEqual(response.status_code,200,response.text)
        return {"Authorization":"Bearer "+response.json()["token"]}

    def action(self,user,code,op,value,**extra):
        return self.client.post("/api/action",headers=user,json=dict(code=code,op=op,value=value,**extra))

    def test_registration(self):
        def register(role, name, invite=""):
            response = self.client.post("/api/register", json=dict(role=role, name=name, key=invite))
            self.assertEqual(response.status_code, 200, response.text)
            return response.json()["key"]
        agency = self.login("agency", register("agency", "A"))
        self.assertEqual(self.client.get("/api/trips", headers=agency).json(), [])
        trip = self.action(agency, None, "create", "Registration trip", start="2026-12-01",
                           end="2026-12-02", guide="Guide").json()
        self.assertRegex(trip["code"], r"^[A-F0-9]{16}$")
        guide_key = register("guide", "Guide", trip["guide_code"])
        self.login("guide", guide_key)
        tourist = self.login("tourist", register("tourist", "Traveler", trip["code"]))
        self.assertEqual(self.action(tourist, trip["code"], "delay", "15").status_code, 403)
        self.action(agency, trip["code"], "assign", "Replacement")
        self.assertEqual(self.client.post("/api/session", json=dict(role="guide", key=guide_key)).status_code, 403)

    def test_assistant_batch_and_shared_help(self):
        key = self.client.post("/api/register", json={"role":"agency", "name":"Travel desk"}).json()["key"]
        agency = self.login("agency", key)
        trip = self.action(agency, None, "create", "Assigned trip", guide="Guide",
                           start="2026-12-01", end="2026-12-01").json()
        code = trip["code"]
        guide = self.login("guide", trip["guide_code"])
        tourist = self.login("tourist", code)
        self.action(tourist, code, "help", "Feeling unwell near the gate", location=[28,77], shareAgency=True)
        shared = self.client.get("/api/trips", headers=agency).json()[0]["help_requests"]
        self.assertEqual(next(iter(shared.values()))["detail"], "Feeling unwell near the gate")
        items = [dict(place="Delhi Fort", at=1796115600, minutes=45)]
        draft = self.action(guide, code, "batch_proposal", "Delhi", items=items,
                            start="2026-12-01", end="2026-12-01").json()
        self.assertEqual(draft["stops"], [])
        proposal = draft["batch_proposals"][0]["id"]
        self.assertEqual(self.action(guide, code, "create_batch", proposal).status_code, 403)
        created = self.action(agency, code, "create_batch", proposal).json()
        self.assertNotEqual(created["code"], code)
        self.assertEqual(created["stops"][0]["place"], "Delhi Fort")
        self.assertEqual(self.action(agency, code, "create_batch", proposal).status_code, 404)

    def test_trip_lifecycle(self):
        agency=self.login("agency","alpha")
        other=self.login("agency","beta")
        trip=self.action(agency,None,"create","City tour",destination="Jaipur",start="2026-11-28",end="2026-11-30",guide="Guide",contact="000").json()
        code=trip["code"]
        guide=self.login("guide",trip["guide_code"])
        visitor=self.login("tourist",code)
        second=self.login("tourist",code)
        self.assertEqual(self.client.get("/api/trips",headers=other).json(),[])
        self.assertEqual(self.action(other,code,"assign","X").status_code,403)
        self.assertEqual(self.action(visitor,code,"delay","5").status_code,403)
        with self.client.websocket_connect("/live") as socket:
            socket.send_text(visitor["Authorization"][7:])
            self.assertEqual(socket.receive_text(),"connected")
            at=int(time.time())+600
            items=[dict(place=p,at=at+i*7200,minutes=45) for i,p in enumerate(("Palace","Fort"))]
            self.assertEqual(self.action(guide,code,"approve","Draft",items=items).status_code,200)
            self.assertEqual(socket.receive_text(),"update")
        get=lambda user:self.client.get("/api/trips",headers=user).json()[0]
        data=get(visitor)
        self.assertEqual(len(data["stops"]),2)
        self.assertEqual(data["update_texts"]["1"],"Itinerary updated")
        self.assertIn(1,data["pending_updates"])
        r=data["reminders"][0]
        self.assertTrue(r["active"])
        self.action(visitor,code,"receipt",r["id"])
        self.assertTrue(get(visitor)["reminders"][0]["delivered"])
        for _ in range(2):
            data=self.action(guide,code,"delay","30",requestId="retry").json()
            self.assertEqual(data["stops"][0]["at"],at+1800)
            self.assertEqual(data["stops"][0]["end"],at+4500)
        self.assertFalse(get(visitor)["reminders"][0]["active"])
        self.action(visitor,code,"help","separated",location=[26.9,75.8])
        self.assertNotIn("help_requests",get(visitor))
        self.assertIsNone(get(second)["my_help"])
        owned=next(t for t in self.client.get("/api/trips",headers=agency).json() if t["code"]==code)
        self.assertNotIn("help_requests",owned)
        uid,req=next(iter(get(guide)["help_requests"].items()))
        self.assertEqual(req["location"],[26.9,75.8])
        self.action(visitor,code,"revoke","withdraw")
        self.assertNotIn("location",get(guide)["help_requests"][uid])
        self.action(guide,code,"resolve",uid)
        self.assertEqual(get(visitor)["my_help"]["status"],"Resolved")
        response=self.client.post("/api/translate",headers=visitor,json={"q":"Hello","source":"en","target":"hi"})
        self.assertEqual(response.status_code,503)
        self.action(agency,code,"assign","New guide",contact="111")
        self.assertEqual(self.client.get("/api/trips",headers=guide).status_code,401)
        self.assertEqual(self.client.get("/api/trips").status_code,401)

    def test_duplicate_stops_are_removed_when_approving_itinerary(self):
        agency=self.login("agency","alpha")
        trip=self.action(agency,None,"create","Duplicate test",start="2026-11-28",end="2026-11-30",guide="Guide").json()
        guide=self.login("guide",trip["guide_code"])
        at=int(time.time())+600
        response=self.action(guide,trip["code"],"approve","Draft",items=[
            dict(place="Amber Fort",at=at,minutes=45),
            dict(place=" amber fort ",at=at,minutes=60),
            dict(place="City Palace",at=at+3600,minutes=45),
        ])
        self.assertEqual(response.status_code,200,response.text)
        self.assertEqual([(stop["place"],stop["at"]) for stop in response.json()["stops"]],
                         [("Amber Fort",at),("City Palace",at+3600)])

    def test_startup_removes_existing_duplicate_stops_and_reminders(self):
        import server

        trip=server.blank("Duplicate test","A","Guide","")
        first=server.clean_stop("Amber Fort",int(time.time())+600)
        duplicate=server.clean_stop(" amber fort ",first["at"])
        unique=server.clean_stop("City Palace",first["at"]+3600)
        trip["stops"]=[first,duplicate,unique]
        trip["reminders"]=[
            {"id":f"reminder/{first['id']}/{first['at']}"},
            {"id":f"reminder/{duplicate['id']}/{duplicate['at']}"},
        ]
        with patch.object(server,"trips",return_value=[trip]), patch.object(server,"save"):
            server.initialize()
        self.assertEqual([stop["id"] for stop in trip["stops"]],[first["id"],unique["id"]])
        self.assertEqual([reminder["id"] for reminder in trip["reminders"]],
                         [f"reminder/{first['id']}/{first['at']}"])

    def test_empty_login_has_explicit_validation_error(self):
        response=self.client.post("/api/session",json={"role":"agency","key":" "})
        self.assertEqual(response.status_code,400)
        self.assertEqual(response.json()["detail"],"Enter your agency password or access code")

    def test_notification_status_is_exposed_without_subscription_data(self):
        import server
        from access import visible

        trip=server.blank("Notification test","A","Guide","")
        trip["people"]["tourist-1"]={"language":"en","subscription":{"endpoint":"private"}}
        trip["guide_subscription"]={"endpoint":"private"}
        tourist=visible(trip,{"role":"tourist","id":"tourist-1"})
        guide=visible(trip,{"role":"guide"})
        self.assertTrue(tourist["notifications_enabled"])
        self.assertTrue(guide["notifications_enabled"])
        self.assertNotIn("subscription",tourist)
        self.assertNotIn("guide_subscription",guide)

    def test_shell(self):
        import re
        html=self.client.get("/").text
        for file in re.findall(r'(?:src|href)="(/[^"]+)"',html):
            self.assertEqual(self.client.get(file).status_code,200,file)

    def test_gemini_assistant(self):
        import json
        import providers

        payload={"candidates":[{"content":{"parts":[{"text":json.dumps({
            "action":"0","values":[{"field":"name","value":"Jaipur tour"}],"reply":"Reviewing the trip."
        })}]}}]}
        body={"text":"Create a Jaipur tour","choices":[{"id":"0","label":"Create trip"}]}
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), \
                patch.object(providers,"request_json",return_value=payload) as request:
            result=providers.assistant(body,{"role":"agency"})
        self.assertEqual(result["action"],"0")
        self.assertEqual(result["values"][0]["value"],"Jaipur tour")
        self.assertIn("X-Goog-Api-Key",request.call_args.args[2])

    def test_gemini_transcription_and_speech(self):
        import base64
        import providers

        with patch.object(providers,"gemini_interaction",return_value={"output_text":"Jaipur jaana hai"} ) as interaction:
            self.assertEqual(providers.gemini_transcribe("YXVkaW8=","hi"),"Jaipur jaana hai")
        self.assertEqual(interaction.call_args.args[0]["input"][1]["mime_type"],"audio/webm")

        audio=base64.b64encode(b"RIFF-test-audio").decode()
        with patch.object(providers,"gemini_interaction",return_value={
            "steps":[{"type":"model_output","content":[{"type":"audio","data":audio}]}]
        }) as interaction:
            self.assertEqual(providers.gemini_speech("नमस्ते","hi"),audio)
        self.assertEqual(interaction.call_args.args[0]["model"],"gemini-3.8-flash-tts")

    def test_gemini_translation_preserves_clock_times(self):
        import providers

        def translate(instruction,text):
            self.assertIn("[[WISPER_TIME_0]]",text)
            return {"translation":"हम [[WISPER_TIME_0]] मिलेंगे"}

        with patch.object(providers,"gemini_json",side_effect=translate):
            result=providers.gemini_translate("Meet at 09:30","en","hi")
        self.assertEqual(result,"हम 09:30 मिलेंगे")

    def test_gemini_trip_question(self):
        import server

        trip={"code":"TEST","stops":[{"status":"Upcoming","place":"Amber Fort","at":2000000000,"instructions":"Use the east gate."}]}
        with patch.object(server,"nlu_available",return_value=True), \
                patch.object(server,"get",return_value=trip), \
                patch.object(server,"allowed",return_value=True), \
                patch.object(server,"gemini_json",return_value={"field":"instructions"}):
            result=server.trip_question({"q":"What should I do there?"},{"role":"tourist","code":"TEST"})
        self.assertEqual(result,{"available":True,"field":"instructions","value":"Use the east gate."})

    def test_gemini_assistant_rejects_malformed_response(self):
        import providers
        from fastapi import HTTPException

        payload={"candidates":[{"content":{"parts":[{"text":"not JSON"}]}}]}
        body={"text":"Create a trip","choices":[{"id":"0","label":"Create trip"}]}
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), \
                patch.object(providers,"request_json",return_value=payload):
            with self.assertRaises(HTTPException) as error:
                providers.assistant(body,{"role":"agency"})
        self.assertEqual(error.exception.status_code,503)

    def test_gemini_rejection_has_actionable_configuration_error(self):
        import io
        import urllib.error
        import providers
        from fastapi import HTTPException

        rejected=urllib.error.HTTPError(
            "https://generativelanguage.googleapis.com/v1beta/models/test:generateContent",
            400,"Bad Request",{},io.BytesIO(b'{"error":{"message":"API key not valid"}}')
        )
        with patch.object(providers.urllib.request,"urlopen",side_effect=rejected):
            with self.assertRaises(HTTPException) as error:
                providers.request_json("https://generativelanguage.googleapis.com/v1beta/models/test:generateContent")
        self.assertIn("GEMINI_API_KEY",error.exception.detail)

    def test_gemini_overload_has_retry_message(self):
        import urllib.error
        import providers
        from fastapi import HTTPException

        overloaded=urllib.error.HTTPError(
            "https://generativelanguage.googleapis.com/v1beta/models/test:generateContent",
            503,"Unavailable",{},None
        )
        with patch.object(providers.urllib.request,"urlopen",side_effect=overloaded):
            with self.assertRaises(HTTPException) as error:
                providers.request_json("https://generativelanguage.googleapis.com/v1beta/models/test:generateContent")
        self.assertIn("temporarily busy",error.exception.detail)

    def test_gemini_overload_falls_back_to_available_model(self):
        import providers
        from fastapi import HTTPException

        payload={"candidates":[{"content":{"parts":[{"text":"{}"}]}}]}
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), \
                patch.object(providers,"request_json",side_effect=[
                    HTTPException(503,"Gemini is temporarily busy. Please retry shortly."),
                    payload,
                ]) as request:
            self.assertEqual(providers.gemini_json("Reply in JSON","Health check"),{})
        self.assertIn("models/gemini-3.6-flash:generateContent",request.call_args.args[0])

    def test_login_failure_tracking_is_bounded(self):
        import asyncio
        from types import SimpleNamespace
        from fastapi import HTTPException
        import server

        server.failures.clear()

        async def fail_from(host):
            request=SimpleNamespace(client=SimpleNamespace(host=host))
            try:
                await server.login({"role":"tourist","key":"missing"},request)
            except HTTPException as error:
                self.assertEqual(error.status_code,403)

        async def attempts():
            await asyncio.gather(fail_from("192.0.2.1"),fail_from("192.0.2.2"),fail_from("192.0.2.3"))

        try:
            with patch.object(server,"MAX_LOGIN_CLIENTS",2):
                asyncio.run(attempts())
                tracked=len(server.failures)
        finally:
            server.failures.clear()

        self.assertLessEqual(tracked,2)

    def test_trip_history_is_bounded_and_does_not_save_transcripts(self):
        import server

        trip=server.blank("History test","A","Guide","")
        user={"role":"guide","id":"guide-1"}
        for i in range(503):
            server.change(trip,"announce",f"Update {i}",{},user)
        server.change(trip,"voice","private spoken text",{"language":"en","intent":"unknown"},user)

        self.assertEqual(len(trip["alerts"]),500)
        self.assertEqual(len(trip["updates"]),500)
        self.assertEqual(trip["updates"][0]["index"],4)
        self.assertEqual(len(trip["metrics"]["voice"]),1)
        self.assertNotIn("transcript",trip["metrics"]["voice"][0])

    def test_non_demo_startup_does_not_seed_sample_trip(self):
        import server

        with patch.object(server,"demo",False), \
                patch.object(server,"trips",return_value=[]), \
                patch.object(server,"save") as save:
            server.initialize()
        save.assert_not_called()

    def test_empty_agency_accounts_cannot_expose_demo_binding(self):
        import subprocess
        import sys

        env=os.environ.copy()
        env.update({"HOST_BIND":"0.0.0.0","AGENCY_PASSWORD":"","AGENCY_ACCOUNTS":"{}",
                    "GEMINI_API_KEY":"","WISPER_DB":":memory:"})
        result=subprocess.run([sys.executable,"-c","import server"],env=env,capture_output=True,text=True)
        self.assertNotEqual(result.returncode,0)
        self.assertIn("Set non-demo agency credentials",result.stderr)

    def test_non_demo_startup_disables_existing_sample_trip(self):
        import server

        trip=server.blank("Jaipur heritage trail","A","Guide","")
        trip.update(code="JAIPUR",guide_code="GUIDE-JAIPUR",status="Active")
        with patch.object(server,"demo",False), \
                patch.object(server,"trips",return_value=[trip]), \
                patch.object(server,"save"):
            server.initialize()
        self.assertEqual(trip["status"],"Cancelled")

    def test_pushes_are_bounded_and_expired_subscriptions_are_removed(self):
        import asyncio
        import threading
        import time as clock
        from types import SimpleNamespace
        import push
        import server
        from pywebpush import WebPushException
        from storage import get,save

        trip=server.blank("Push test","A","Guide","")
        users=[f"person-{i}" for i in range(12)]
        trip["people"]={uid:{"subscription":{"endpoint":uid},"language":"en"} for uid in users}
        trip["updates"]=[{"index":1,"text":"Update","recipients":users,"delivered":[],"pushed":[]}]
        save(trip)
        active=peak=0
        lock=threading.Lock()

        def fake_send(*args):
            nonlocal active,peak
            with lock:
                active+=1
                peak=max(peak,active)
            clock.sleep(0.01)
            with lock: active-=1

        try:
            with patch.object(push,"send",side_effect=fake_send):
                asyncio.run(push.send_batch(trip["code"],"update",[
                    (uid,trip["people"][uid]["subscription"],"Update","update-1",1) for uid in users
                ]))
            latest=get(trip["code"])
            self.assertEqual(len(latest["updates"][0]["pushed"]),12)
            self.assertGreater(peak,1)
            self.assertLessEqual(peak,push.SEND_BATCH_SIZE)

            def expired(*args):
                raise WebPushException("expired",response=SimpleNamespace(status_code=410))

            with patch.object(push,"send",side_effect=expired):
                asyncio.run(push.send_batch(trip["code"],"update",[
                    ("person-0",latest["people"]["person-0"]["subscription"],"Update","update-1",1)
                ]))
            self.assertNotIn("subscription",get(trip["code"])["people"]["person-0"])
        finally:
            from storage import execute
            execute("DELETE FROM trips WHERE code=?",(trip["code"],))
