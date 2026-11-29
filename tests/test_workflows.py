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
                                      "AGENCY_ACCOUNTS":'{"A":"alpha","B":"beta"}',"TRANSLATION_API_KEY":""})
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
        guide_key = register("guide", "Guide", trip["guide_code"])
        self.login("guide", guide_key)
        tourist = self.login("tourist", register("tourist", "Traveler", trip["code"]))
        self.assertEqual(self.action(tourist, trip["code"], "delay", "15").status_code, 403)
        self.action(agency, trip["code"], "assign", "Replacement")
        self.assertEqual(self.client.post("/api/session", json=dict(role="guide", key=guide_key)).status_code, 403)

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

    def test_shell(self):
        import re
        html=self.client.get("/").text
        for file in re.findall(r'(?:src|href)="(/[^"]+)"',html):
            self.assertEqual(self.client.get(file).status_code,200,file)
