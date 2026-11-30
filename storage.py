import hashlib
import json
import os
import secrets
import sqlite3
import time

url = os.getenv("DATABASE_URL")
if url:
    import psycopg
    db = psycopg.connect(url, autocommit=True)
else:
    # On a serverless host the bundle is read-only; only /tmp is writable (and
    # ephemeral per instance). Use it as a fallback so a keyless demo still runs.
    default_db = "/tmp/wisper.sqlite" if os.getenv("VERCEL") else "trips.sqlite"
    db = sqlite3.connect(os.getenv("WISPER_DB", default_db), isolation_level=None, check_same_thread=False)


def execute(sql, params=()):
    return db.execute(sql.replace("?", "%s") if url else sql, params)


execute("CREATE TABLE IF NOT EXISTS trips(code TEXT PRIMARY KEY, data TEXT NOT NULL)")
execute("CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, expires BIGINT, data TEXT)")
execute("CREATE TABLE IF NOT EXISTS requests(id TEXT PRIMARY KEY, code TEXT NOT NULL)")


execute("CREATE TABLE IF NOT EXISTS registrations(key_hash TEXT PRIMARY KEY, role TEXT NOT NULL, data TEXT NOT NULL)")
execute("CREATE TABLE IF NOT EXISTS geocache(query TEXT PRIMARY KEY, data TEXT NOT NULL)")


def save(trip):
    execute("INSERT INTO trips VALUES (?,?) ON CONFLICT(code) DO UPDATE SET data=excluded.data",
            (trip["code"], json.dumps(trip, ensure_ascii=False)))


def trips():
    return [json.loads(row[0]) for row in execute("SELECT data FROM trips ORDER BY code")]


def get(code):
    row = execute("SELECT data FROM trips WHERE code=?", (code,)).fetchone()
    return json.loads(row[0]) if row else None


def digest(token):
    return hashlib.sha256(token.encode()).hexdigest()


def issue(user):
    token = secrets.token_urlsafe(32)
    execute("DELETE FROM sessions WHERE expires < ?", (int(time.time()),))
    execute("INSERT INTO sessions VALUES (?,?,?)", (digest(token), int(time.time())+86400*7, json.dumps(user)))
    return token
