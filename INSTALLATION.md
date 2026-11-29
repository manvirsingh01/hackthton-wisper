# INSTALLATION.md

## Setup & Run Guide

This project can be set up two ways — pick the one matching your goal. Both are
described in `TECH_STACK.md` as Path A (Bubble) and Path B (custom-coded/Docker).

---

## Path A — Bubble.io Setup (Production App)

Use this path to actually publish and demo the real product. Full data model and
workflow spec: `BUBBLE_PRODUCTION_PLAN.md`.

1. **Create the app**
   - New blank Bubble app, enable the Responsive engine.
2. **Install plugins**
   - API Connector
   - Audio/Media Recorder (for mic input)
   - Push Notifications (e.g. OneSignal)
   - Google Maps element
   - Bubble's built-in Geolocation (no install needed)
3. **Build the data model**
   - Create all Data Types from `BUBBLE_PRODUCTION_PLAN.md` Section 2 (`User`
     extension fields, `TravelAgency`, `Trip`, `ItineraryItem`, `Reminder`,
     `ScheduleChangeLog`, `VoiceRequest`, `HelpRequest`, `TranslationSession`).
   - Apply Privacy Rules per Section 3 of that document before adding any real
     user data.
4. **Configure API Connector calls**
   - Add one call each for Speech-to-Text, Text-to-Speech, Translation,
     Distance/Maps, and Weather, using your chosen providers.
   - Wrap every call in the shared **"Safe External Call"** backend workflow
     pattern so a missing key degrades gracefully instead of crashing (shows
     "(simulated)" or a "key not set" message).
5. **Set environment keys**
   - Add provider API keys under the **Development** environment first for
     testing; add production keys under **Live** only when ready to launch.
   - The app must open to its main dashboard screen with **no keys set at all** —
     every voice/translation/maps/weather feature should show its fallback
     message instead of failing silently.
6. **Build pages & workflows**
   - Build the five pages and reusable elements listed in
     `BUBBLE_PRODUCTION_PLAN.md` Section 4.
   - Implement the eight workflows in Section 5, in this order: Trip Creation →
     Tourist Join → Itinerary Planning → Schedule Change → Automatic Reminders →
     Companion Q&A → Help Request → Live Translation.
7. **Seed sample data**
   - Create one sample `TravelAgency`, one `User` (Guide), a `Trip` with a 2-day
     Jaipur itinerary, and 3–4 sample tourist `User`s, so dashboards aren't empty
     during a demo.
8. **Test, then publish**
   - Run through the production-readiness checklist in
     `BUBBLE_PRODUCTION_PLAN.md` Section 9.
   - Deploy to Live when the checklist is complete.

---

## Path B — Custom-Coded Stack (Docker, Self-Hosted)

Use this path when a public GitHub repo + single-command Docker startup is
required (e.g. a hackathon submission).

### Prerequisites

- Docker and Docker Compose installed
- Git

No API keys are required just to start the app. Any feature that needs a key
(speech-to-text, translation, text-to-speech, maps/weather) shows a clear
**"key not set"** message in its place rather than crashing.

### Run the workspace

From the directory containing `docker-compose.yml`, run:

```sh
docker compose up --build
```

Open http://localhost:3001. The web container listens on 3000 internally.
PostgreSQL stays on the Compose network. The named volume preserves trips across restarts.
Set `HOST_PORT` to choose a different public port. Stop with `docker compose down`.

For a local SQLite run with uv:

```sh
uv run --python 3.12 --with-requirements requirements.txt uvicorn server:app --port 3001
```

Use the default single application worker. It owns the scheduler and live WebSocket registry.
Without DATABASE_URL the app uses trips.sqlite. WISPER_DB overrides the SQLite path.

### Try the sample trip

| Dashboard | Access |
|---|---|
| Travel agency | Password `demo` |
| Guide | Code `GUIDE-JAIPUR` |
| Tourist | Code `JAIPUR`, then your name and language |

Open the guide and tourist dashboards in separate tabs. On the guide dashboard, try
“Two days in Jaipur, Amber Fort, Hawa Mahal, City Palace, and shopping time.”
Review the proposed stops, edit their times, and approve. Then try “30 minutes late.”
The tourist sees the revised schedule and can send a private help request.
The sample phone number is illustrative. Set an actual guide contact on your own trips.

### Optional configuration

Copy `.env.example` to `.env` for Docker. For uv, use `--env-file .env` and
omit DATABASE_URL for SQLite. Use distinct settings and databases for testing and live use.

| Setting | Integration |
|---|---|
| AGENCY_PASSWORD | Replaces the demo agency password and hides sample access hints. Read the guide code inside the agency dashboard. |
| AGENCY_ACCOUNTS | JSON object mapping agency names to distinct secret passwords. Each sees its own trips. |
| STT_API_KEY / TTS_API_KEY | Google Cloud Speech-to-Text v1 and Text-to-Speech v1. Without keys the app uses available browser speech services and typed input. |
| GEMINI_API_KEY / GEMINI_MODEL | Google Gemini interprets guide commands. Use a Gemini API key from the hackhthon project. Local rules handle common commands and code-mixed times. |
| TRANSLATION_API_KEY | Google Cloud Translation v2. An eight-language travel phrasebook works without a key. |
| MAPS_API_KEY / WEATHER_API_KEY | Google Distance Matrix and Google Weather current conditions. Enable Geocoding and Weather for the weather key. Missing or unavailable providers use labeled estimates. |
| VAPID_PUBLIC_KEY / VAPID_PRIVATE_KEY / VAPID_SUBJECT | Web Push application server keys and contact URI. Public key is base64url uncompressed P-256. Use a PEM private key file accessible to the process or the private key encoding supported by pywebpush. |

Microphone, geolocation, service workers and browser push require localhost or HTTPS.
Tourists opt into background notifications. In-app reminders work without push keys.
The scheduler checks every 15 seconds. Delivery metrics count client acknowledgements.
A browser push service accepting a message does not confirm a person read it.
Queued actions retry while the signed-in tab is open. Location is never queued.
Switching dashboards clears that tab's cached itinerary and pending actions.

### Verification and backup

```sh
uv run --python 3.12 --with-requirements requirements.txt --with httpx python -m unittest discover -s tests -v
node --test tests/planner.test.js
```

The agency dashboard provides a trip-summary JSON export. Back up the full database
(including membership and receipt records) with:

```sh
docker compose exec -T db pg_dump -U postgres -Fc travel_platform > wisper.dump
```

Restore into a separate empty PostgreSQL database using pg_restore, verify sample
trip and membership counts, and protect the backup as private traveller data.
