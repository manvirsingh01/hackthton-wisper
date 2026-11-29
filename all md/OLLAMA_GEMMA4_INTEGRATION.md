# Deprecated: Gemma 4 integration with hosted Ollama

This deployment guide is obsolete. Wisper now uses Gemini exclusively for
AI-backed features. Configure `GEMINI_API_KEY` and `GEMINI_MODEL` as described
in `INSTALLATION.md`; no Ollama endpoint is used by the app. The remaining
instructions are retained only as historical reference.

This guide covers the Wisper travel coordination app. The first milestone is to run command interpretation and translation through your hosted Gemma model. Later milestones extend Gemma to trip planning, trip questions, announcements, and voice. The settings and code changes below are a plan. The current app still uses its existing providers.

## 1. Verify the hosted model

Your Ollama base URL is `https://dozen-gmt-concerts-transcripts.trycloudflare.com`. The workspace check returned DNS error 6 (could not resolve host), so the running model and inference response could not be verified. Run these checks from a machine with network access while the host and tunnel are running.

On the machine hosting Ollama, run:

```bash
ollama list
curl -fsS http://127.0.0.1:11434/api/tags
```

If Gemma 4 is missing, run `ollama pull gemma4:e4b` on that host. Try `gemma4:e2b` if memory or latency is a problem. If you already have a model installed, copy its exact tag from the list.

On the Mac running the app, check the tunnel and test a short inference:

```bash
WISPER_OLLAMA_URL='https://dozen-gmt-concerts-transcripts.trycloudflare.com'
curl -fsS --max-time 15 "${WISPER_OLLAMA_URL}/api/tags"

curl -fsS --max-time 90 "${WISPER_OLLAMA_URL}/api/chat" \
  -H 'Content-Type: application/json' \
  --data-binary '{
    "model": "gemma4:e4b",
    "messages": [
      {"role": "user", "content": "Translate to Hindi: Meet at the main gate at 4:30 PM. Return only the translation."}
    ],
    "stream": false,
    "think": false,
    "options": {"temperature": 0, "num_predict": 192}
  }'
```

Look for the exact model name in the first response and the translation in `message.content` in the second. A Quick Tunnel gets a new random hostname when recreated. To start a replacement on the Ollama host, run `cloudflared tunnel --url http://127.0.0.1:11434` and use the hostname printed by that process. Keep the Ollama server and tunnel running during the demo.

## 2. Configure Docker and the backend

Add these proposed settings to `.env.example`. Put the current tunnel hostname in the local `.env` on the app machine.

```dotenv
AI_PROVIDER=ollama
OLLAMA_BASE_URL=https://dozen-gmt-concerts-transcripts.trycloudflare.com
OLLAMA_MODEL=gemma4:e4b
OLLAMA_TIMEOUT_SECONDS=60
```

Pass the values into `docker-compose.yml` under `services.web.environment`:

```yaml
AI_PROVIDER: ${AI_PROVIDER:-gemini}
OLLAMA_BASE_URL: ${OLLAMA_BASE_URL:-}
OLLAMA_MODEL: ${OLLAMA_MODEL:-gemma4:e4b}
OLLAMA_TIMEOUT_SECONDS: ${OLLAMA_TIMEOUT_SECONDS:-60}
```

Use FastAPI for all Ollama calls. Browser requests continue to go to the app's authenticated endpoints. The backend reads the model and provider URL from operator configuration, never from a traveler request. Send requests to `/api/chat` with streaming disabled. Give inference its own timeout because the current external provider helper uses 12 seconds. Validate timeout settings on startup, bound prompt and response sizes, and avoid logging prompts or credentials. Measure cold and warm requests before settling on the timeout and concurrency limit.

In `server.py`, update the configuration endpoint's `nlu` flag. It currently depends on `GEMINI_API_KEY`, so the frontend skips interpretation when that key is empty. Compute the flag from the configured provider and its required settings. Keep explicit provider selection so Ollama mode cannot silently send traveler text to Google.

After implementing the provider, rebuild and recreate the web service:

```bash
docker compose up -d --build web
docker compose ps
docker compose logs --tail=80 web
docker compose exec -T web python -c 'import os, urllib.request; url=os.environ["OLLAMA_BASE_URL"].rstrip("/") + "/api/tags"; print(urllib.request.urlopen(url, timeout=15).status)'
```

## 3. Move interpretation and translation to Gemma

### Command interpretation

In `providers.py`, route `POST /api/interpret` to the Ollama client when selected. Keep the authenticated endpoint and response fields expected by `static/app.js`.

- Send the command as a user message under a system instruction for multilingual travel commands. Treat the command solely as input to classify.
- Pass a JSON schema in Ollama's `format` field. Require `intent`, `minutes`, and `stops`. Allow only `plan_trip`, `adjust_schedule`, `ask_question`, `request_help`, `translate`, and `unknown`. Bound stop count, stop length, and delay using the app's supported limits.
- Parse `message.content` and validate types and values server-side. Use `unknown` for an ambiguous command. Return a controlled 503 for timeouts, upstream failure, or unusable model output so the frontend can use its existing local rules.
- A command such as “Pickup ko 15 minute delay karo” should yield `{"intent":"adjust_schedule","minutes":15,"stops":[]}`. Gemma proposes the action. The guide's confirmation and the server's permission checks control schedule changes.

### Translation

In `server.py`, keep `POST /api/translate` and its current input fields `q`, `source`, and `target`. Reuse the existing language and length checks. Add an Ollama branch that returns the same JSON string the frontend already reads aloud.

- Instruct Gemma to translate only the supplied text and preserve times, dates, names, stop labels, links, and numbers.
- Use the app's supported language names in the prompt for English, Hindi, Marathi, Bengali, Punjabi, Kannada, Telugu, and Tamil. Return identical-language input directly.
- Check for an empty, truncated, or malformed response. For repeated published announcements, cache by trip/event revision and target language. Keep the source announcement available if translation fails.

## 4. Use Gemma across the app

| Feature | Gemma's role | App behavior |
|---|---|---|
| Itinerary drafting | Suggest stops in travel order and draft short instructions. | Resolve the locations, compute times with the existing planner and route data, then show the guide a preview. Label simulated results. |
| Traveler questions | Explain the next stop, meeting point, and current instructions in the user's language. | Retrieve only the authorized trip's current data. If a detail is missing, show that it is unavailable. |
| Schedule updates | Turn a confirmed change into a concise announcement and translate it. | Save the change first, generate localized messages ahead of delivery, and send the standard update if generation fails. |
| Reminder wording | Draft “what to do now” from the verified event instructions. | Use the stored event time and existing reminder delivery. Keep inference off the timer's critical path. |
| Voice | Interpret the resulting transcript. Evaluate audio-capable builds later with real WebM/Opus recordings. | Add browser speech recognition and speech synthesis where supported. Keep typing and existing speech provider paths available. |
| Weather and routing | Explain provider results in plain language. | Fetch weather and route estimates independently. Gemma never supplies live conditions from memory. |

Implement in order: interpretation and translation, itinerary drafting and trip Q&A, cached multilingual announcements, then voice and audio evaluation.

## 5. Protect the hosted endpoint

Use the provided Quick Tunnel for a short-lived demo with sample data. Anyone who discovers an unprotected public Ollama URL can access the exposed service, and a browser login on the Wisper frontend does not protect that URL. For a longer-running deployment, put an authenticated inference-only proxy or a protected named tunnel in front of Ollama. Allow only the required inference paths, apply request limits, and store proxy credentials on the backend. Stop the Quick Tunnel when its test is finished. Keep `.env` and any access credentials out of Git.

## 6. Verify the integration

- Test `/api/tags` and `/api/chat` from the app host, then verify reachability from the Docker web container.
- With Ollama selected and Gemini credentials absent, verify that the browser still calls `/api/interpret` and that both interpretation and translation succeed.
- Test English, Hindi, Punjabi, Kannada, and a mixed-language voice command. Verify that the translation preserves “4:30 PM” and the meeting location.
- As a guide, preview and confirm a 15-minute delay. As a traveler, verify that a similar prompt cannot change the schedule. Check that the group receives the updated instruction.
- Test a cold start, repeated warm requests, an invalid model tag, malformed model output, and an unavailable tunnel. Saved trips and scheduled reminders should remain available.
- Run the existing suites from the repository root after the changes.

```bash
python -m pip install -r requirements.txt httpx
python -m unittest discover -s tests
node --test tests/planner.test.js
```

| Symptom | Check |
|---|---|
| DNS resolution fails | Verify the current hostname in the tunnel log and retry from the app machine. Replace an expired hostname in `.env` and recreate the web container. |
| Tunnel returns a gateway error | Check that Ollama responds on the tunnel host's loopback interface and that the tunnel forwards to the correct port. |
| Ollama returns model not found | Copy the exact model tag from `/api/tags` or pull the model on the hosting machine. |
| Response is incomplete | Check Ollama logs and response metadata, then adjust the output limit or shorten the prompt. |
| The frontend only uses local rules | Check the provider-aware `nlu` flag, Compose environment forwarding, and the result of the Docker connectivity check. |

## Documentation

- [Gemma 4 model tags](https://ollama.com/library/gemma4)
- [Ollama Chat API](https://docs.ollama.com/api/chat)
- [Ollama structured outputs](https://docs.ollama.com/capabilities/structured-outputs)
- [Cloudflare Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/)
