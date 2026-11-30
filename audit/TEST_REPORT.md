# Wisper — Full Test Report

**Date:** 2026-11-30 · **Build:** Docker (`HOST_PORT=3002`), PostgreSQL · service-worker cache `wisper-shell-v21`

This report covers: (1) the automated test suites, (2) a live functional matrix of every operation, (3) the security attack suite, and (4) the 3-person live communication demo recorded to video.

---

## 1. Automated suites

| Suite | Command | Result |
|---|---|---|
| Python workflow tests | `uv run … python -m unittest discover -s tests` | **41 passed**, 1 skipped (35 + 6 security-fix regression tests) |
| Node planner/voice/UI tests | `node --test tests/*.test.js` | **25 passed** |
| JS syntax | `node --check static/app.js` | OK |
| Whitespace | `git diff --check` | OK |
| Real-React render of every screen (welcome, agency, guide, tourist) | SSR smoke test | 0 warnings |

---

## 2. Functional matrix — every operation, end to end (30/30 PASS)

Run against the live app (`audit/function_results.json`). Each row was exercised by the authorized role and verified.

| Area | Checks (all PASS) |
|---|---|
| **Agency** | create trip (descriptive name + readable code `MYSORE-07DEC-…`); new trip starts *Awaiting guide plan*; assign guide (new guide code); request changes; approve plan → trip Active + tourist code issued; set status; rename trip |
| **Guide** | sign in with issued code; add/plan stops; planning does not auto-activate before approval; submit plan for approval; announcement; delay cascades to upcoming stops; resolve alert; coordination metrics |
| **Tourist** | join only after approval; set language; feedback; attendance |
| **Translation** | clock time preserved (`Meet at 4:30 PM` → `गेट 1 पर 4:30 PM मिलें`) |
| **Alerts** | guide notified **with** location; agency notified **without** location; notification event raised |
| **Translated call** | tourist starts call; guide answers; tourist Hindi → guide hears English ("I am near the market"); guide English → tourist hears Hindi ("वहीँ रुको, मैं आ रहा हूँ") |
| **Map** | geocode returns stop coordinates (OpenStreetMap Nominatim) |

**Live Gemini** was exercised throughout (agent trip-planning, translation, call translation, trip Q&A) and responded correctly, using the model-fallback chain when the primary model was busy.

---

## 3. Security attack suite (30/31 defended)

Full results in `audit/attack_results.json`; analysis in `audit/SECURITY_AUDIT.md`.

| Category | Probes | Defended |
|---|---|---|
| Authentication / sessions | 4 | 4 |
| Authorization / IDOR | 6 | 6 |
| Approval-gate bypass | 2 | 2 |
| Call hijack / privacy | 3 | 3 |
| Location privacy | 2 | 2 |
| Injection (XSS / SQL) | 1 | 1 |
| Input validation / DoS bounds | 6 | 6 |
| SSRF | 1 | 1 |
| Mass assignment | 1 | 1 |
| Registration abuse | 2 | 2 |
| Prompt injection (agent) | 1 | 1 |
| Rate limiting | 2 | 1 (F1 is a by-design trade-off) |
| **Total** | **31** | **30** |

Findings (all abuse/hardening, no data-exposure or privilege bugs): F1 shared IP login bucket (Low), F2 no traveller cap (Medium), F3 no per-action/AI rate limit (Medium), F4 missing security headers (Low), F5 geocoder lock contention (Low).

**All five fixed and re-verified** (see `SECURITY_AUDIT.md` §5): per-user rate limiting on writes + AI endpoints, `GROUP_SIZE_LIMIT`, per-IP+role login bucket cleared on success, and a security-headers middleware. Live re-checks confirmed the login bucket is now role-scoped (agency/guide still log in while tourist is flooded), writes 429 at the cap, and the app + map load with 0 CSP violations.

---

## 4. Three-person live communication demo

**Video:** `audit/wisper-3way-demo.mp4` (41 s, 2160×688, side-by-side panes: **Travel Agency | Tour Guide | Tourist**).

Three real browser tabs were driven as three people on the **same live trip** (Jaipur). What the video shows, with all three dashboards updating in real time over WebSockets:

1. **Everyone signs in** — agency, guide (English) and a tourist who joins live in **Hindi** using the joining code `JAIPUR`.
2. **Join notification** — the guide and agency both get "Anjali Sharma joined".
3. **Announcement** — the guide sends "Meet at Hawa Mahal … 4:30 PM"; the tourist receives it translated to Hindi; the agency sees the announcement.
4. **Help alert** — the tourist raises an alert; the **guide sees it with location**, the **agency sees it without location**, both via banner + bell.
5. **Translated call** — the tourist calls the guide and speaks Hindi; the guide hears/sees it in English; the guide replies in English and the tourist hears/sees it in Hindi. Captions show both the original and the translation on each side. (Microphone speech is simulated via the call API, since the headless browser has no mic; the UI and translation path are real.)

> Verification stills captured from the encoded video confirmed each stage rendered correctly across all three panes.

---

## 5. How to reproduce

```bash
# App
HOST_PORT=3002 docker compose up -d --build web

# Suites
uv run --python 3.12 --with-requirements requirements.txt --with httpx python -m unittest discover -s tests
node --test tests/*.test.js
node --check static/app.js && git diff --check

# Live attack + functional probes (app must be running)
python3 audit/../<scratch>/attack.py        # 31 attack probes
python3 audit/../<scratch>/functions.py      # 30 functional checks
```

(The `attack.py` / `functions.py` drivers and the video recorder were run from the session scratchpad; their JSON outputs are saved in `audit/`.)
