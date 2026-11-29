# Wisper voice-first implementation and QA

The dashboard opens with **Talk to Wisper** as its primary command control. The typed command field appears when the user chooses **Use typed requests** or voice capture is unavailable. Users can speak or enter their access credentials. Spoken credentials use the sign-in flow and bypass the dashboard command interpreter. Role selection can start by voice before sign-in using “agency,” “guide,” or “tourist.”

## Activate the assistant

| Operating system | Shortcut |
|---|---|
| macOS | Control + Option + W |
| Windows | Ctrl + Alt + W |
| Linux | Ctrl + Alt + W |

With Wisper focused, press the shortcut or click **Talk to Wisper**. Activate again to stop recording. For actions that need confirmation, activate again and say **Confirm** or **Cancel**. These are dashboard shortcuts. A system-wide shortcut while another app is focused would require a separate OS integration. Microphone and geolocation permission prompts remain browser-controlled.

With Ollama configured, Wisper can match spoken commands to eligible dashboard controls. Guides can ask for itinerary drafts and schedule changes, travelers can ask trip questions or request help, and agencies can describe trip details verbally. Manual form controls remain available for review, incomplete details, and recovery. A voice-confirmed help request goes to the guide without location. Location sharing requires separate consent. Say “share my location with my guide,” activate the assistant again, and confirm. The browser may also request permission.

## High, medium, and low findings

| Severity | Finding | Solution or next verification | Status |
|---|---|---|---|
| High | Typed requests were prominent even during normal voice use. The app had separate capture controls. | Use the primary assistant for listening. Reveal the typed request only when requested or on failure. | Fixed and covered by automated voice UI tests |
| High | The assistant filled live form fields before confirmation. | Validate a copy and commit the values only when confirmed. Discard pending actions on a trip or session change and check that the target control is still attached before applying it. | Verified in Chrome with simulated transcripts and the deployed model. Cancel left the form untouched and confirm created a synthetic trip. |
| High | Spoken help could stop at a native confirmation dialog. | Use a spoken confirmation for private help. Retain explicit location consent for manual help. | Fixed in code. Backend help, visibility, revoke, and resolution checks passed |
| High | Hosted model connectivity and inference needed verification. | Check the current tunnel URL and model with `/api/tags` from the app host. Then verify `/api/chat` and the in-app voice flows. See `OLLAMA_GEMMA4_INTEGRATION.md`. | Verified from Docker. The host listed `gemma4:latest`, and the Chrome agency flow used live inference. |
| High | Deployment and browser checks require Docker and a running app. | Run the end-to-end checklist below in the deployment environment with a real microphone and working Ollama endpoint. | Docker and Chrome verified on port 3002. Physical microphone and device checks remain open. |
| Medium | The old Alt+W binding had no platform-specific label. | Use the same physical control/alt combination on all three desktops, expose the shortcut to assistive technology, and ignore repeat, composition and AltGraph events. | Fixed. Simulated platform tests passed. Real OS focus and shortcut conflicts still need checks |
| Medium | Speech permissions and provider availability can interrupt voice use. | Keep visible fallback controls and verify the browser, microphone, language and provider on each demo device. Real speech recognition accuracy and text-to-speech are still unverified. | Partially verified |
| Medium | Some steps still need manual interaction, including credentials, browser permissions, location sharing, and dashboard switching. | Retain explicit controls. Spoken registration, role selection, login, sign-out and optional location consent are implemented. Test onboarding and recovery with speakers of each supported language. | Open |
| Low | The existing Python tests emit a SQLite connection cleanup warning and a framework deprecation warning. | The test suite closes its SQLite connection on teardown. Recheck framework warnings when upgrading dependencies. | Current suite passed. |
| Low | A browser could keep a cached copy of the previous frontend. | Updated the service worker cache version for the voice changes. | Fixed in code. Offline browser migration still needs verification |

## Automated results

| Check | Result |
|---|---|
| Python integration tests with an isolated SQLite database and FastAPI TestClient | **3 passed.** Coverage includes registration, role authorization, trip lifecycle, WebSocket updates, itinerary approval, delay idempotency, reminders, help visibility, and static assets. |
| Node planner and voice tests | **6 passed.** Two planner tests and four voice tests cover platform shortcut labels, activation, repeat filtering, stopping, and the typed fallback. The voice tests simulate browser speech APIs. |
| React render smoke check | Chooser, agency, guide, and tourist dashboards rendered. |
| JavaScript syntax and Git whitespace | Passed. |
| Docker, deployed Gemma and offline shell | Verified on the Mac using Chrome. All three roles signed in with simulated speech. |
| Physical microphone, audible output, OS-level key delivery, real background push | Pending device verification. |

From the repository root, with Python dependencies and `httpx` installed:

```bash
python -m unittest discover -s tests
node --test tests/*.test.js
node --check static/app.js
git diff --check
```

## End-to-end acceptance checklist

Run on a working instance with the Ollama provider enabled, microphone permission granted, and a fresh test trip. Use synthetic data.

1. **Start and sign in** — Start Docker Desktop, run `docker compose up -d --build`, and open the configured host port (currently `http://localhost:3002`). Verify registration and sign-in for each role. Speak “guide” at the chooser and confirm the correct credential screen opens.
2. **Activate across desktops** — On macOS, Windows and Linux, press the shortcut with the dashboard focused. Expect exactly one recording to start. Verify the alternative on-screen control, stop behavior, permission denial, and the default hidden typed field.
3. **Agency** — In one request describe a new trip, dates, destination, guide and contact. Confirm that missing required fields prompt for clarification. Say “cancel” and confirm there is no new trip. Repeat and say “confirm,” then verify trip creation, guide assignment, and the intended trip status.
4. **Guide** — Speak a two-stop itinerary and review stop names, times, and instructions. Approve by voice. Say “Pickup ko 15 minute delay karo,” then approve the change. Verify the change is applied once and appears on the traveler dashboard.
5. **Traveler** — Ask where and when to meet next. Verify the answer against the saved itinerary. Ask to change the itinerary and verify permissions hold. Request help, cancel once, then confirm and verify that only the assigned guide receives the private request without location.
6. **Languages and reminders** — Verify Hindi, Kannada, Punjabi, and English requests and replies. Translations should preserve times and pickup names. Verify both visible and audible reminders with the dashboard open. Verify background delivery separately with push configured.
7. **Failure and recovery** — Turn off the Ollama tunnel, deny the microphone, test a slow response, and go offline. Verify a helpful message and reachable manual controls, check for duplicate mutations, and restore the provider before repeating the original request.
8. **Session safety** — Start a spoken change, switch trip or sign out, and try to confirm. Verify that the old action is not applied.

Release the voice-first workflow after all high-severity live checks pass and each required role can finish its core task without typing after sign-in.
