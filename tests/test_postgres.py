import os
import subprocess
import sys
import unittest


@unittest.skipUnless(os.getenv("WISPER_TEST_DATABASE_URL"), "set WISPER_TEST_DATABASE_URL to an isolated test database")
class PostgresStorage(unittest.TestCase):
    def test_trip_round_trip(self):
        env=os.environ.copy()
        env["DATABASE_URL"]=env["WISPER_TEST_DATABASE_URL"]
        script="""
import secrets
from storage import execute, get, save
trip={"code":"PG-"+secrets.token_hex(8).upper(),"name":"Postgres test"}
try:
    save(trip)
    assert get(trip["code"]) == trip
finally:
    execute("DELETE FROM trips WHERE code=?", (trip["code"],))
"""
        result=subprocess.run([sys.executable,"-c",script],env=env,capture_output=True,text=True)
        self.assertEqual(result.returncode,0,result.stderr)
