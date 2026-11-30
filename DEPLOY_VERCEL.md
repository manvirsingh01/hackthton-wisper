# Deploy Wisper to Vercel

Wisper runs on Vercel as a Python (ASGI/FastAPI) serverless function that serves both the REST API and the static frontend (including the landing page at `/welcome.html`).

## Files that make it deploy

| File | Purpose |
|---|---|
| `api/index.py` | Serverless entrypoint — exposes the FastAPI `app` and seeds the DB on cold start |
| `vercel.json` | Serves the frontend as **static files via Vercel's CDN** and sends only `/api/*` and `/live` to the Python function |
| `.vercelignore` | Keeps tests, Docker, docs and the demo video out of the bundle |
| `requirements.txt` | Python dependencies Vercel installs |

### Routing (what the user sees)

- **`/`** → the welcome / landing page (`static/welcome.html`), served statically.
- **`/app`** → the application (`static/index.html`), served statically. The landing's buttons (Get started, Sign in, …) all link here.
- **`/api/*`, `/live`** → the Python function.
- All `.js` / `.css` / images → served statically from the CDN.

This split matters: serving the HTML/JS/CSS from the CDN (not through the Python function) is what makes the landing → app navigation and all assets load reliably on Vercel. **After changing `vercel.json`, you must redeploy for it to take effect.**

## Read this first — serverless limits

Vercel freezes the function between requests, so two features of the full app **do not run there**:

- **Live WebSocket push (`/live`)** — Vercel has no WebSockets. The app still works: it loads data over REST and every action returns fresh state. What you lose is instant push to *other* open screens (they refresh on their own next action/reload, not the moment someone else changes something).
- **Background reminder scheduler** — the 15-second loop that fires reminders is skipped (guarded by the `VERCEL` env var). Stop status still advances live in the browser; server-pushed reminders won't fire.

If you need real-time push + background jobs, run the Docker image (see `README.md`) on a host that stays up (Render, Fly.io, Railway, a VM). Vercel is best here for a **demo / preview**.

## Database — REQUIRED (this is the usual "login doesn't work" cause)

**You must set `DATABASE_URL` to a shared external Postgres, or sign-in will not work on Vercel.**

Why: Vercel runs many independent serverless instances. Your login creates a session, but the *next* request may land on a *different* instance. With the `/tmp` SQLite fallback each instance has its own private database, so the session isn't found → you get bounced back to the sign-in screen ("the password doesn't move forward"). A single shared Postgres fixes this because every instance reads/writes the same data.

### It must be a Postgres database — not a Global Config / Edge Config store

In Vercel, **Storage** offers several things. A **Global Config / Edge Config store** is a tiny key-value store (feature flags) and **will not work** here. You need a **Postgres** database.

**Easiest path (Vercel Postgres / Neon):**
1. Vercel → your project → **Storage → Create Database → Postgres** (Neon). Give it a name, create it, and **Connect** it to this project.
2. That automatically adds `POSTGRES_URL`, `POSTGRES_URL_NON_POOLING`, etc. to the project's env vars. **The app auto-detects these — you don't have to copy anything.**
3. **Redeploy.** On first boot the four demo trips seed automatically.

**Or any other Postgres (Supabase, Neon direct, …):** add **`DATABASE_URL`** = `postgresql://user:pass@host/dbname?sslmode=require` in the project's Environment Variables, then redeploy.

The app looks for, in order: `DATABASE_URL`, `POSTGRES_URL_NON_POOLING`, `POSTGRES_URL`.

Without `DATABASE_URL` the app still *boots* (SQLite in `/tmp`) but login is unreliable across instances — only use that for a single-request smoke test.

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | Needed? | Notes |
|---|---|---|
| `DATABASE_URL` | **Required** | Shared Postgres, with `?sslmode=require`. Login fails without it (see above). |
| `GEMINI_API_KEY` | For the assistant, translation, voice | Without it, AI features return a "not configured" message |
| `GEMINI_MODEL` | Optional | Default `gemini-3.8-flash` |
| `SARVAM_API_KEY` | Optional | Sarvam speech-to-text / text-to-speech |
| `MAPS_API_KEY` | Optional | Google geocoding for the live map (else OpenStreetMap) |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Optional | Web Push |

### To keep the `demo` password working — do NOT set these

- **`AGENCY_PASSWORD`** and **`AGENCY_ACCOUNTS`** — leave them **unset/empty**. If you set `AGENCY_PASSWORD`, the agency password becomes *that value*, and `demo` is rejected. Leaving both empty keeps demo mode (password `demo`).
- **`HOST_BIND`** — don't set it (or leave `127.0.0.1`). Setting it to something else used to crash a public demo; that guard is now skipped on Vercel, but there's no reason to set it.

`VERCEL` is set automatically by the platform — it disables the background scheduler and skips the self-host demo guard.

## Deploy

### Option A — Git (recommended)
1. Push this repo to GitHub/GitLab/Bitbucket.
2. In Vercel: **Add New → Project → Import** the repo.
3. Framework preset: **Other** (the `vercel.json` handles the build).
4. Add the environment variables above.
5. **Deploy.** Your app is at `https://<project>.vercel.app/` and the landing at `https://<project>.vercel.app/welcome.html`.

### Option B — Vercel CLI
```bash
npm i -g vercel
vercel          # first run: link/create the project, then a preview deploy
vercel env add GEMINI_API_KEY      # repeat for each variable
vercel --prod   # production deploy
```

## Function duration (AI calls can be slow)

Gemini calls can take 10–30 s. Vercel's function timeout is plan-dependent (Hobby is short). If assistant/translate requests time out, raise **Max Duration** in the project's function settings, or keep AI usage light. The model-fallback chain already trims the worst latency.

## After deploy — quick check

- `https://<project>.vercel.app/welcome.html` — the landing page renders.
- `https://<project>.vercel.app/api/config` — returns JSON (`{"demo":true,...}`).
- `https://<project>.vercel.app/` — the app loads; sign in as agency `demo` (demo mode) and the four sample trips appear once the DB is reachable.
