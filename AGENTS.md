# Repository Guidelines

## Project structure

Wisper is a voice-first travel coordination app for agencies, guides, and tourists. FastAPI routes and trip workflows live in `server.py`. Keep authentication and trip visibility in `access.py`, persistence in `storage.py`, external API calls in `providers.py`, and background notifications in `push.py`.

FastAPI serves the frontend directly from `static/`. Edit dashboard interactions in `app.js`, itinerary calculations in `planner.js`, and speech capture in `speech.js`. Update the shell cache version in `static/sw.js` when changing cached assets. Keep application changes out of the vendored React files.

## Build and development commands

Run commands from the repository root.

- `HOST_PORT=3002 docker compose up -d --build web` builds and starts the app with PostgreSQL. Open `http://localhost:3002`.
- `uv run --python 3.12 --with-requirements requirements.txt uvicorn server:app --reload --port 3001` starts a local development server. With `DATABASE_URL` unset, it uses SQLite.
- `node --check static/app.js` checks frontend syntax. Run `git diff --check` for whitespace errors.

## Coding style and configuration

Use four-space indentation, `snake_case` for Python functions, and `camelCase` for JavaScript functions. Match the surrounding module’s style. Keep provider URLs and credentials in operator configuration. Use `.env.example` for setting names and keep local secrets in `.env`. Enforce role and trip permissions on the server for both spoken and typed actions.

## Testing

Run the Python workflow suite with `uv run --python 3.12 --with-requirements requirements.txt --with httpx python -m unittest discover -s tests`. It uses unittest, FastAPI TestClient, and an isolated SQLite database. Name new modules `tests/test_*.py`.

Run planner and voice tests with `node --test tests/*.test.js`. Use `*.test.js` for new Node tests. For voice changes, follow `WISPER_VOICE_QA.md` and report physical microphone checks separately from simulated transcripts.

## Commits and pull requests

The short Git history uses plain-language subjects without a consistent prefix. Use a descriptive subject such as “Preserve pickup times in translated reminders.” In a pull request, explain the user-visible change, identify affected roles, and list the checks you ran. Link a related issue when available and include a screenshot or short recording for dashboard changes.
