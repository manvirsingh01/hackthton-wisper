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

    def setUp(self):
        import access, server
        access._rate_buckets.clear()
        server.failures.clear()

    def test_security_headers_present(self):
        response=self.client.get("/api/config")
        self.assertEqual(response.headers.get("X-Frame-Options"),"DENY")
        self.assertEqual(response.headers.get("X-Content-Type-Options"),"nosniff")
        self.assertIn("frame-ancestors 'none'",response.headers.get("Content-Security-Policy",""))
        self.assertIn("default-src 'self'",response.headers.get("Content-Security-Policy",""))
        self.assertIn("microphone=(self)",response.headers.get("Permissions-Policy",""))

    def test_login_rate_limit_is_scoped_per_role(self):
        # Set up an approved trip first, then confirm that hammering agency logins
        # does not lock out a valid guide/tourist from the same source IP.
        agency=self.login("agency","alpha")
        trip=self.action(agency,None,"create","Scope trip",destination="X",start="2026-12-01",end="2026-12-01",
                         guide="G",items=[dict(place="Gate",at=1796115600)]).json()
        self.action(agency,trip["code"],"approve_plan","approve")
        for i in range(21):
            self.client.post("/api/session",json={"role":"agency","key":f"bad{i}"})
        self.assertEqual(self.client.post("/api/session",json={"role":"agency","key":"bad"}).status_code,429)
        # Different roles from the same source are unaffected:
        self.assertEqual(self.client.post("/api/session",json={"role":"guide","key":trip["guide_code"]}).status_code,200)
        self.assertEqual(self.client.post("/api/session",json={"role":"tourist","key":trip["code"],"name":"Ok"}).status_code,200)

    def test_login_success_clears_the_failure_bucket(self):
        for i in range(19):
            self.client.post("/api/session",json={"role":"agency","key":f"bad{i}"})
        self.assertEqual(self.login("agency","alpha")["Authorization"][:6],"Bearer")
        # Cleared: a fresh run of failures can start again without being pre-blocked.
        for i in range(19):
            self.assertNotEqual(self.client.post("/api/session",json={"role":"agency","key":f"x{i}"}).status_code,429)

    def test_traveller_cap_blocks_roster_flooding(self):
        import server
        agency=self.login("agency","alpha")
        trip=self.action(agency,None,"create","Capped trip",destination="X",start="2026-12-01",end="2026-12-01",
                         guide="G",items=[dict(place="Gate",at=1796115600)]).json()
        code=trip["code"]
        self.action(agency,code,"approve_plan","approve")
        original=server.GROUP_SIZE_LIMIT
        server.GROUP_SIZE_LIMIT=3
        try:
            for i in range(3):
                self.assertEqual(self.client.post("/api/session",json={"role":"tourist","key":code,"name":f"T{i}"}).status_code,200)
            blocked=self.client.post("/api/session",json={"role":"tourist","key":code,"name":"Overflow"})
            self.assertEqual(blocked.status_code,403)
            self.assertIn("limit",blocked.json()["detail"])
        finally:
            server.GROUP_SIZE_LIMIT=original

    def test_action_rate_limit_stops_floods(self):
        import access
        agency=self.login("agency","alpha")
        trip=self.action(agency,None,"create","Flood trip",destination="X",start="2026-12-01",end="2026-12-01",
                         guide="G",items=[dict(place="Gate",at=1796115600)]).json()
        cap,_=access.RATE_LIMITS["action"]
        statuses=[self.action(agency,trip["code"],"rename",f"n{i}").status_code for i in range(cap+5)]
        self.assertEqual(statuses[0],200)                       # starts allowing writes
        self.assertIn(429,statuses)                             # then blocks the flood
        self.assertNotIn(200,statuses[statuses.index(429):])    # once blocked, stays blocked

    def test_ai_endpoints_are_rate_limited(self):
        import access
        agency=self.login("agency","alpha")
        trip=self.action(agency,None,"create","AI trip",destination="Jaipur",start="2026-12-01",end="2026-12-02",
                         guide="G",items=[dict(place="Gate",at=1796115600)]).json()
        self.action(agency,trip["code"],"approve_plan","approve")
        guide=self.login("guide",trip["guide_code"])
        cap,_=access.RATE_LIMITS["ai"]
        # Gemini is unconfigured in tests, so these fail at the provider (503), but the
        # throttle runs first — past the cap the response becomes 429, proving the limiter fires.
        codes=[self.client.post("/api/translate",headers=guide,
                                json={"q":"hi","source":"en","target":"hi"}).status_code for _ in range(cap+3)]
        self.assertIn(429,codes)

    def test_registration(self):
        def register(role, name, invite=""):
            response = self.client.post("/api/register", json=dict(role=role, name=name, key=invite))
            self.assertEqual(response.status_code, 200, response.text)
            return response.json()["key"]
        agency = self.login("agency", register("agency", "A"))
        self.assertEqual(self.client.get("/api/trips", headers=agency).json(), [])
        trip = self.action(agency, None, "create", "Registration trip", start="2026-12-01",
                           end="2026-12-02", guide="Guide", items=[dict(place="Fort", at=1796115600)]).json()
        self.assertRegex(trip["code"], r"^TRIP-01DEC-[A-HJ-NP-Z2-9]{8}$")
        guide_key = register("guide", "Guide", trip["guide_code"])
        self.login("guide", guide_key)
        self.action(agency, trip["code"], "approve_plan", "approve")
        tourist = self.login("tourist", register("tourist", "Traveler", trip["code"]))
        self.assertEqual(self.action(tourist, trip["code"], "delay", "15").status_code, 403)
        self.action(agency, trip["code"], "assign", "Replacement")
        self.assertEqual(self.client.post("/api/session", json=dict(role="guide", key=guide_key)).status_code, 403)

    def test_assistant_batch_and_shared_help(self):
        key = self.client.post("/api/register", json={"role":"agency", "name":"Travel desk"}).json()["key"]
        agency = self.login("agency", key)
        trip = self.action(agency, None, "create", "Assigned trip", guide="Guide",
                           start="2026-12-01", end="2026-12-01", items=[dict(place="Gate", at=1796115600)]).json()
        code = trip["code"]
        self.action(agency, code, "approve_plan", "approve")
        guide = self.login("guide", trip["guide_code"])
        tourist = self.login("tourist", code)
        self.action(tourist, code, "help", "Feeling unwell near the gate", location=[28,77], shareAgency=True)
        shared = self.client.get("/api/trips", headers=agency).json()[0]["help_requests"]
        self.assertEqual(next(iter(shared.values()))["detail"], "Feeling unwell near the gate")
        items = [dict(place="Delhi Fort", at=1796115600, minutes=45)]
        draft = self.action(guide, code, "batch_proposal", "Delhi", items=items,
                            start="2026-12-01", end="2026-12-01").json()
        self.assertEqual([stop["place"] for stop in draft["stops"]], ["Gate"])  # the proposal is kept separate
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
        at=int(time.time())+600
        # The guide drafts and submits the plan; the agency approves it; then tourists join.
        self.action(guide,code,"approve","Draft",items=[dict(place="Palace",at=at,minutes=45)])
        self.action(guide,code,"submit_plan","First day only")
        self.action(agency,code,"approve_plan","approve")
        visitor=self.login("tourist",code)
        second=self.login("tourist",code)
        self.assertEqual(self.client.get("/api/trips",headers=other).json(),[])
        self.assertEqual(self.action(other,code,"assign","X").status_code,403)
        self.assertEqual(self.action(visitor,code,"delay","5").status_code,403)
        with self.client.websocket_connect("/live") as socket:
            socket.send_text(visitor["Authorization"][7:])
            self.assertEqual(socket.receive_text(),"connected")
            items=[dict(place="Fort",at=at+7200,minutes=45)]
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
        agency_view=next(iter(owned["help_requests"].values()))
        self.assertEqual(agency_view["detail"],"separated")
        self.assertNotIn("location",agency_view)
        self.assertTrue(any(e["kind"]=="alert" for e in owned["events"]))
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
        # "/" is the landing page; the app lives at "/app". Both must load, and
        # every local asset each references must return 200.
        landing=self.client.get("/")
        self.assertEqual(landing.status_code,200)
        self.assertIn("Less coordinating",landing.text)   # the welcome/landing page
        app=self.client.get("/app")
        self.assertEqual(app.status_code,200)
        self.assertIn('id="root"',app.text)               # the React app shell
        for page in (landing.text,app.text):
            for file in re.findall(r'(?:src|href)="(/[^"]+)"',page):
                self.assertEqual(self.client.get(file).status_code,200,file)

    def test_agent_trip_creation_names_codes_and_planning(self):
        agency=self.login("agency","alpha")
        other=self.login("agency","beta")
        stops=[dict(place="Baga Beach",at=1796115600,minutes=90,kind="Sightseeing"),
               dict(place="Fort Aguada",at=1796126400,minutes=60,kind="Sightseeing")]
        trip=self.action(agency,None,"create","Goa",destination="Goa",start="2026-12-10",end="2026-12-13",
                         guide="",items=stops).json()
        self.assertEqual(trip["name"],"Goa 4-day group trip · 10–13 Dec 2026")
        self.assertRegex(trip["code"],r"^GOA-10DEC-[A-HJ-NP-Z2-9]{8}$")
        self.assertEqual(trip["guide"],"Guide to be assigned")
        self.assertEqual(trip["status"],"Planning")
        self.assertEqual([s["place"] for s in trip["stops"]],["Baga Beach","Fort Aguada"])
        code=trip["code"]
        renamed=self.action(agency,code,"rename","Goa Coastal Escape · 10–13 Dec 2026").json()
        self.assertEqual(renamed["name"],"Goa Coastal Escape · 10–13 Dec 2026")
        planned=self.action(agency,code,"plan","Assistant itinerary",
                            items=[dict(place="Anjuna Flea Market",at=1796202000,minutes=60,kind="Shopping")]).json()
        self.assertEqual(len(planned["stops"]),3)
        self.assertEqual(planned["status"],"Planning")
        self.assertEqual(self.action(other,code,"rename","Taken over").status_code,403)
        guide=self.login("guide",renamed["guide_code"])
        self.assertEqual(self.action(guide,code,"rename","Guide rename").status_code,403)
        self.assertEqual(self.action(guide,code,"plan","x",items=stops).status_code,403)
        self.assertEqual(self.action(agency,code,"rename","x"*121).status_code,400)
        self.assertIsNone(planned["tourist_code"])
        self.action(agency,code,"approve_plan","approve")
        # The joining code works for tourists even when typed in lower case.
        self.login("tourist",code.lower(),"Asha")

    def test_agent_operations_are_filtered_by_role(self):
        from providers import clean_operations
        proposed=[{"op":"create_trip","name":"Goa Coastal Escape","destination":"Goa","start":"2026-12-10","end":"2026-12-13",
                   "stops":[{"at":"2026-12-10T09:00","place":"Baga Beach","kind":"Sightseeing","minutes":90},
                            {"at":"tomorrow","place":"Bad time"},{"at":"2026-12-10T13:00","place":"Lunch","kind":"Picnic"}]},
                  {"op":"delay","minutes":15},{"op":"open","tab":"map"},{"op":"drop_database"},"junk"]
        agency=clean_operations(proposed,"agency")
        self.assertEqual([step["op"] for step in agency],["create_trip","open"])
        self.assertEqual([stop["place"] for stop in agency[0]["stops"]],["Baga Beach","Lunch"])
        self.assertEqual(agency[0]["stops"][1]["kind"],"Sightseeing")
        self.assertEqual([step["op"] for step in clean_operations(proposed,"guide")],["delay","open"])
        self.assertEqual([step["op"] for step in clean_operations(proposed,"tourist")],["open"])
        self.assertEqual(clean_operations("not a list","agency"),[])
        self.assertEqual(len(clean_operations([{"op":"open"}]*20,"tourist")),8)

    def test_gemini_assistant_returns_agent_operations(self):
        import json
        import providers

        payload={"candidates":[{"content":{"parts":[{"text":json.dumps({
            "action":"answer","values":[],"reply":"I can create this trip.",
            "operations":[{"op":"create_trip","destination":"Goa","start":"2026-12-10","end":"2026-12-13","name":"Goa Coastal Escape"},
                          {"op":"delay","minutes":10}]
        })}]}}]}
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), \
                patch.object(providers,"request_json",return_value=payload) as request:
            result=providers.assistant({"text":"Create a Goa trip","choices":[],"tabs":["calendar","map","DROP"]},{"role":"agency"})
        self.assertEqual([step["op"] for step in result["operations"]],["create_trip"])
        instruction=request.call_args.args[1]["systemInstruction"]["parts"][0]["text"]
        self.assertIn("calendar, map",instruction)
        self.assertNotIn("DROP",instruction)

    def test_geocode_uses_cache_spreads_unknown_places_and_checks_access(self):
        import providers
        agency=self.login("agency","alpha")
        other=self.login("agency","beta")
        trip=self.action(agency,None,"create","Map trip",destination="Mapville",start="2026-12-10",end="2026-12-10",
                         items=[dict(place="Known Fort · east gate",at=1796115600),dict(place="Unknown Lane",at=1796122800)]).json()
        lookups=[]
        def fake_lookup(query):
            lookups.append(query)
            return {"mapville":[10.0,20.0],"known fort, mapville":[10.1,20.1]}.get(query.casefold())
        with patch.object(providers,"lookup_place",side_effect=fake_lookup):
            first=self.client.post("/api/geocode",headers=agency,json={"code":trip["code"]}).json()
            second=self.client.post("/api/geocode",headers=agency,json={"code":trip["code"]}).json()
            denied=self.client.post("/api/geocode",headers=other,json={"code":trip["code"]})
        known,unknown=(first["stops"][s["id"]] for s in trip["stops"])
        self.assertEqual(first["center"],[10.0,20.0])
        self.assertEqual(known,{"point":[10.1,20.1],"approximate":False})
        self.assertTrue(unknown["approximate"])
        self.assertLess(abs(unknown["point"][0]-10.0),0.02)
        self.assertFalse(first["pending"])
        self.assertEqual(second["stops"],first["stops"])
        self.assertEqual(lookups,["Mapville","Known Fort, Mapville","Unknown Lane, Mapville"])
        self.assertEqual(denied.status_code,403)

    def test_geocode_limits_new_lookups_per_request(self):
        import providers
        agency=self.login("agency","alpha")
        items=[dict(place=f"Place {i}",at=1796115600+i*3600) for i in range(6)]
        trip=self.action(agency,None,"create","Busy trip",destination="Busytown",start="2026-12-10",end="2026-12-10",items=items).json()
        with patch.object(providers,"lookup_place",return_value=[1.0,2.0]) as lookup:
            first=self.client.post("/api/geocode",headers=agency,json={"code":trip["code"]}).json()
        self.assertEqual(lookup.call_count,providers.GEOCODE_LOOKUPS_PER_REQUEST)
        self.assertTrue(first["pending"])

    def test_approval_workflow_notifies_each_role_and_gates_joining(self):
        agency=self.login("agency","alpha")
        trip=self.action(agency,None,"create","Hampi ruins weekend",destination="Hampi",start="2026-12-05",end="2026-12-06",
                         guide="Old guide").json()
        code=trip["code"]
        self.assertEqual(trip["approval"],"Awaiting guide plan")
        assigned=self.action(agency,code,"assign","Lakshmi",contact="+91 1").json()
        guide=self.login("guide",assigned["guide_code"])
        guide_view=self.client.get("/api/trips",headers=guide).json()[0]
        self.assertIn("New assignment",guide_view["events"][-1]["text"])
        self.assertEqual(self.client.post("/api/session",json=dict(role="tourist",key=code,name="Early")).status_code,403)
        self.assertEqual(self.action(guide,code,"submit_plan","Ready").status_code,400)  # no stops yet
        self.assertEqual(self.action(agency,code,"approve_plan","approve").status_code,400)
        self.action(guide,code,"approve","Draft",items=[dict(place="Virupaksha Temple",at=1796115600)])
        self.assertEqual(self.client.get("/api/trips",headers=guide).json()[0]["status"],"Planning")
        self.assertEqual(self.action(guide,code,"submit_plan","Temple first").json()["approval"],"Awaiting agency approval")
        agency_view=next(t for t in self.client.get("/api/trips",headers=agency).json() if t["code"]==code)
        self.assertIn("submitted the plan",agency_view["events"][-1]["text"])
        self.assertEqual(self.action(guide,code,"approve_plan","self approve").status_code,403)
        self.action(agency,code,"request_changes","Add a lunch stop")
        guide_view=self.client.get("/api/trips",headers=guide).json()[0]
        self.assertEqual((guide_view["approval"],guide_view["review_note"]),("Changes requested","Add a lunch stop"))
        self.action(guide,code,"approve","Draft",items=[dict(place="Mango Tree restaurant",at=1796122800,kind="Meal")])
        self.action(guide,code,"submit_plan","Lunch added")
        approved=self.action(agency,code,"approve_plan","approve").json()
        self.assertEqual((approved["approval"],approved["status"],approved["tourist_code"]),("Approved","Active",code))
        self.assertIn(code,self.client.get("/api/trips",headers=guide).json()[0]["events"][-1]["text"])
        self.login("tourist",code,"Ravi")
        joined=self.client.get("/api/trips",headers=guide).json()[0]["events"][-1]
        self.assertEqual(joined["kind"],"join")

    def test_translated_call_between_guide_and_tourist(self):
        import server
        agency=self.login("agency","alpha")
        trip=self.action(agency,None,"create","Call trip",destination="Agra",start="2026-12-05",end="2026-12-05",
                         guide="Imran",items=[dict(place="Taj Mahal",at=1796115600)]).json()
        code=trip["code"]
        self.action(agency,code,"approve_plan","approve")
        guide=self.login("guide",trip["guide_code"])
        tourist=self.login("tourist",code,"Meera")
        self.action(tourist,code,"language","hi")
        self.action(guide,code,"language","en")
        ringing=self.action(tourist,code,"call","guide",language="hi").json()
        call=self.client.get("/api/trips",headers=guide).json()[0]["calls"][-1]
        self.assertEqual((call["status"],call["tourist_name"]),("ringing","Meera"))
        self.assertIn("calling",self.client.get("/api/trips",headers=guide).json()[0]["events"][-1]["text"])
        self.assertNotIn("calls",next(t for t in self.client.get("/api/trips",headers=agency).json() if t["code"]==code))
        say=lambda user,text,lang:self.client.post("/api/call-say",headers=user,json=dict(call=call["id"],text=text,language=lang))
        self.assertEqual(say(tourist,"नमस्ते","hi").status_code,400)  # not connected yet
        self.action(guide,code,"answer",call["id"],language="en")
        def translate(text,source,target):
            return {"मैं गेट पर हूँ":"I am at the gate","Stay there, I am coming":"वहीं रुकिए, मैं आ रहा हूँ"}[text]
        with patch.object(server,"nlu_available",return_value=True), patch.object(server,"gemini_translate",side_effect=translate):
            first=say(tourist,"मैं गेट पर हूँ","hi").json()
            second=say(guide,"Stay there, I am coming","en").json()
        self.assertEqual((first["translation"],first["target"]),("I am at the gate","en"))
        self.assertEqual((second["translation"],second["target"]),("वहीं रुकिए, मैं आ रहा हूँ","hi"))
        turns=self.client.get("/api/trips",headers=tourist).json()[0]["calls"][-1]["turns"]
        self.assertEqual([t["speaker"] for t in turns],["tourist","guide"])
        other=self.login("tourist",code,"Stranger")
        self.assertEqual(self.client.get("/api/trips",headers=other).json()[0]["calls"],[])
        self.assertEqual(say(other,"hello","en").status_code,404)
        self.action(tourist,code,"hangup",call["id"])
        self.assertEqual(say(guide,"Are you there?","en").status_code,400)
        guide_call=self.action(guide,code,"call","meera").json()
        self.assertEqual(self.client.get("/api/trips",headers=tourist).json()[0]["calls"][-1]["started_by"],"guide")

    def test_fresh_demo_data_covers_each_workflow_stage(self):
        import server
        saved=[]
        with patch.object(server,"save",side_effect=lambda t:saved.append(t)), patch.object(server,"get",return_value=None):
            server.seed_demo()
        stages={t["name"].split(" ·")[0]:(t["approval"],t["status"]) for t in saved}
        self.assertEqual(stages,{"Jaipur Heritage Trail":("Approved","Active"),"Goa Coastal Escape":("Awaiting guide plan","Planning"),
                                 "Varanasi Ghats & Temples":("Awaiting agency approval","Planning"),
                                 "Kerala Backwaters":("Approved","Completed")})
        jaipur=saved[0]
        self.assertEqual((jaipur["code"],jaipur["guide_code"]),("JAIPUR","GUIDE-JAIPUR"))
        self.assertTrue(any(s["status"]=="Current" for s in jaipur["stops"]))
        self.assertEqual(next(iter(jaipur["help_requests"].values()))["status"],"Open")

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

    def test_gemini_assistant_accepts_values_object_and_requests_schema(self):
        import json
        import providers

        payload={"candidates":[{"content":{"parts":[{"text":json.dumps({
            "action":"answer","values":{},"reply":"Your next stop is Amber Fort."
        })}]}}]}
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), \
                patch.object(providers,"request_json",return_value=payload) as request:
            result=providers.assistant({"text":"Where next?","choices":[]},{"role":"agency"})
        self.assertEqual(result["values"],[])
        self.assertEqual(result["reply"],"Your next stop is Amber Fort.")
        self.assertIn("responseJsonSchema",request.call_args.args[1]["generationConfig"])

    def test_gemini_assistant_tolerates_long_values_alongside_operations(self):
        import json
        import providers

        stops=[{"at":f"2026-12-10T{9+i:02d}:00","place":f"Stop {i}"} for i in range(14)]
        payload={"candidates":[{"content":{"parts":[{"text":json.dumps({
            "action":"itinerary","reply":"Here is the plan.","operations":[{"op":"add_stops","stops":stops}],
            "values":[{"field":s["at"],"value":s["place"]} for s in stops]})}]}}]}
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), patch.object(providers,"request_json",return_value=payload):
            result=providers.assistant({"text":"Plan it","choices":[]},{"role":"guide"})
        self.assertEqual(len(result["operations"][0]["stops"]),14)
        self.assertEqual(len(result["values"]),12)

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
        self.assertIn(f"models/{providers.GEMINI_FALLBACK_MODELS[0]}:generateContent",request.call_args.args[0])

    def test_gemini_fallback_chain_tries_each_model_in_order(self):
        import providers
        from fastapi import HTTPException

        payload={"candidates":[{"content":{"parts":[{"text":"{}"}]}}]}
        busy=HTTPException(503,"Gemini is temporarily busy. Please retry shortly.")
        timeout=HTTPException(503,"Provider temporarily unavailable")
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), \
                patch.object(providers,"GEMINI_MODEL","primary"), \
                patch.object(providers,"GEMINI_FALLBACK_MODELS",["first","second"]), \
                patch.object(providers,"request_json",side_effect=[busy,timeout,payload]) as request:
            self.assertEqual(providers.gemini_json("Reply in JSON","Health check"),{})
        urls=[call.args[0] for call in request.call_args_list]
        self.assertEqual([url.split("/models/")[1].split(":")[0] for url in urls],["primary","first","second"])
        self.assertLessEqual(request.call_args_list[0].args[3],providers.GEMINI_PRIMARY_TIMEOUT)

    def test_gemini_fallback_chain_stops_on_configuration_error(self):
        import providers
        from fastapi import HTTPException

        rejected=HTTPException(503,"Gemini rejected the API key or request. Check GEMINI_API_KEY in .env.")
        with patch.dict(os.environ,{"GEMINI_API_KEY":"test-key"}), \
                patch.object(providers,"request_json",side_effect=[rejected]) as request:
            with self.assertRaises(HTTPException):
                providers.gemini_json("Reply in JSON","Health check")
        self.assertEqual(request.call_count,1)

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
