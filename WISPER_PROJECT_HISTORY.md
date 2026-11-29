# Wisper project history

## What changed and why

Wisper began this session with a FastAPI backend, a browser dashboard for each travel role, and a sample Jaipur trip. The first local demo ran on port 3001 with a separate SQLite database. The Gemma-enabled Docker deployment used PostgreSQL and port 3002 so both demos could run on the same Mac.

| Change implemented | Reason |
|---|---|
| Added explicit Ollama provider selection for authenticated command interpretation and translation. The backend validates structured output, bounds inference and returns a controlled error on provider failure. | A hosted Gemma model could handle multilingual requests while the existing permission checks continued to control trip changes. |
| Protected clock times during translation. | Live testing showed that an otherwise readable translation could rewrite the literal pickup time. Hindi, Punjabi and Kannada subsequently preserved `4:30 PM`. |
| Added role registration and personal sign-in keys. Agencies create their own workspace. Guides and tourists join through the appropriate trip invitation. Reassigning a guide invalidates the old guide’s access. | New users needed a path into the app beyond the sample accounts. |
| Connected itinerary drafting to generated stop instructions, trip questions to authorized stop data, and destination weather to Open-Meteo. The planner computes times and labels simulated estimates. | Guides can review a draft, and travelers can get answers grounded in saved plans and provider data. |
| Prepared localized announcements after saving changes, cached repeat translations, and reused approved stop instructions in reminders. | Travelers receive instructions in their language where available, and reminder delivery can use stored text if inference is unavailable. |
| Added a primary voice control for role selection, registration, sign-in and dashboard actions. The assistant extracts form fields, asks for missing details and previews changes. Typed controls remain available for recovery. | Agencies, guides and tourists can complete common tasks without typing. |
| Validated proposed form values on a copy, cleared pending actions when the trip or session changed, and added spoken confirmation for private help and separate consent for location sharing. | Canceling should leave the form untouched. Confirming should affect only the trip and action the user reviewed. |

## Using voice

Focus the Wisper tab and click **Talk to Wisper**, or use the shortcut below. Activate it again to stop listening. For a proposed change, activate it and say **Confirm** or **Cancel**.

| Desktop | Shortcut |
|---|---|
| macOS | Control + Option + W |
| Windows | Ctrl + Alt + W |
| Linux | Ctrl + Alt + W |

At the chooser, say “agency,” “guide,” or “tourist.” At the credential screen, speak the access code or say “register.” The browser handles microphone and location permission prompts.

## Setup and run

Start Docker Desktop. For a fresh checkout, create a local environment file once. The following macOS commands preserve an existing configuration.

```bash
cd "/Users/manvirsingh/Developer/hackthton wisper"
test -f .env || cp .env.example .env
```

Set `AI_PROVIDER=ollama` in the local environment file. Set `OLLAMA_BASE_URL` to the active endpoint and `OLLAMA_MODEL` to the exact installed tag. The session verified `gemma4:latest` and used `OLLAMA_TIMEOUT_SECONDS=60`. Keep the model server and its tunnel running. On the Ollama host, check the installed models with `ollama list`.

```bash
HOST_PORT=3002 docker compose up -d --build web
docker compose ps
open http://localhost:3002
```

Compose defaults to host port 3001 if no override is supplied. To rerun the repository tests from its root with uv and Node installed:

```bash
uv run --python 3.12 --with-requirements requirements.txt --with httpx python -m unittest discover -s tests
node --test tests/*.test.js
node --check static/app.js
git diff --check
```

## Verification recorded during the session

- **3 Python integration tests passed.** They exercised registration, role isolation, guide reassignment, trip lifecycle, delay idempotency, WebSocket updates, reminders and help visibility.
- **6 Node tests passed.** Two covered planning and four covered shortcut behavior and typed fallback using simulated browser speech APIs. JavaScript syntax and Git whitespace checks also passed.
- **Live provider checks passed.** Docker reached the hosted model. Gemma interpreted a mixed Hindi-English request as a 15-minute delay, translated the sample meeting time into three languages, and classified a trip question that returned a stored meeting place. Open-Meteo returned Jaipur weather. Simulated malformed output and timeout checks exercised the provider failure path.
- **Chrome checks passed on the Mac.** All three registration screens opened and all three roles signed in using simulated transcripts. With live inference, an agency command extracted trip details. Cancel left the form untouched, confirm created a synthetic trip, and the app shell reopened offline.

## Plans and remaining verification

The original [Gemma integration guide](OLLAMA_GEMMA4_INTEGRATION.md) captures the proposed architecture and an early DNS failure. Later Docker and inference checks established connectivity during the session. Longer-running deployment behind an authenticated inference-only proxy, sustained concurrency tuning and direct Gemma evaluation with real WebM/Opus recordings remain planned work.

The [voice QA checklist](WISPER_VOICE_QA.md) tracks device acceptance. Outstanding checks include physical microphone recognition and audible responses, native shortcut conflicts on Windows and Linux, real background push, offline upgrade from a previous cache, multilingual onboarding and recovery, and an end-to-end guide approval followed by traveler notification using real speech. Backend workflow tests and simulated transcripts cover parts of these journeys. Release acceptance is still open.

## Git snapshot

- The working tree was clean before this document was created. The current branch is `main`.
- Merge commit `187177f` joined `8a5fec1` and `f97fae9`. Its single-parent follow-up `a3fecc5` has the same subject, “Merge GitHub main with local Wisper changes.” The follow-up is the current HEAD.
- No merge is in progress, no conflicts were reported, and the stash list was empty.
- Local `main` and the tracking reference `origin/main` were zero commits ahead or behind. A read-only query to the remote independently confirmed that its `main` pointed to `a3fecc5`.
- This history file was created after that commit. It is untracked and has not been committed or pushed.
