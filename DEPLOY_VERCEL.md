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

## Database

Serverless has no persistent disk. Choose one:

- **Recommended — external Postgres.** Create a free Postgres (Vercel Postgres, Neon, or Supabase) and set `DATABASE_URL` (e.g. `postgresql://user:pass@host/dbname`). Data then persists and is shared across all function instances.
- **No database (quick look only).** If `DATABASE_URL` is unset, the app falls back to SQLite in `/tmp`. That works, but each serverless instance has its own copy and it is wiped on redeploy/idle — fine for clicking around, not for anything real.

## Environment variables (Vercel → Project → Settings → Environment Variables)

| Variable | Needed? | Notes |
|---|---|---|
| `DATABASE_URL` | Recommended | External Postgres connection string |
| `GEMINI_API_KEY` | For the assistant, translation, voice | Without it, AI features return a "not configured" message |
| `GEMINI_MODEL` | Optional | Default `gemini-3.8-flash` |
| `SARVAM_API_KEY` | Optional | Sarvam speech-to-text / text-to-speech |
| `AGENCY_PASSWORD` / `AGENCY_ACCOUNTS` | For real use | **Without these the app is in demo mode and the password `demo` is public.** Set them for anything non-demo. |
| `MAPS_API_KEY` | Optional | Google geocoding for the live map (else OpenStreetMap) |
| `VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Optional | Web Push |

`VERCEL` is set automatically by the platform — that's what disables the scheduler.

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
