# hackthton-wisper

### Voice trip assistant

Use **Talk to Wisper** or **Ctrl + Alt + W** for each turn, or select **Start hands-free chat** to listen again after each spoken reply. Say “stop listening” to end hands-free mode. The dashboard sidebar keeps the latest 60 messages per trip in the signed-in browser tab. Gemini receives the latest 12 messages and authorized trip facts for follow-up questions. Signing out clears the transcript.

Set `GEMINI_API_KEY` for conversation and `SARVAM_API_KEY` for Sarvam transcription and playback in Compose. With only Gemini configured, speech uses the Gemini integration. When `GEMINI_MODEL` is busy or slower than `GEMINI_PRIMARY_TIMEOUT_SECONDS`, Wisper tries each model in `GEMINI_FALLBACK_MODELS` in order. Rebuild the web service after changing configuration.

### Dashboard

Each role opens on a calendar with month, week and day views. Each block's left edge shows its status: ongoing, upcoming, planning, completed or cancelled. Its tint shows the activity type. Select a block for its details. The sidebar holds the role's other sections. Open them by clicking, by voice (“open metrics”, “show the translation tab”) or through the assistant. Voice also moves the calendar with “next week,” “day view” or a date such as “2026-12-07.”

Tourists can describe a problem and confirm sharing their message with the guide and agency. “Confirm with location” also requests device coordinates. Guides can ask for a dated itinerary for a new batch, edit its stops, and approve the proposal. The owning agency can create a separate trip from that proposal.

### Assistant as your agent

Tell Wisper what you want done, by voice or in the assistant box, for example “Plan a 3-day Goa beach trip from 10 to 12 December with guide Ravi Naik.”

- Wisper shows the steps it will take: create the trip, add stops, rename, assign a guide, set the status, delay, announce, or open a screen.
- Nothing changes until you press **Confirm** or say “confirm.” Opening a screen happens right away.
- The server checks every step against your role. Agencies plan and create trips, guides adjust schedules and send announcements, and tourists can only ask and navigate.
- New trips get a descriptive name such as “Goa Beach Getaway · 10–12 Dec 2026” and a readable joining code such as `GOA-10DEC-WEKH5QBJ`.

### Trip details and live map

Click a trip on the calendar to open its details. The tabs are Overview, Itinerary, Guide & contact, Help & alerts, and Ask Wisper.

**Live map** lists the current status of each plan. It plots stops on OpenStreetMap: green for completed, amber for happening now, hollow for upcoming. A bus marks the group's position. Help requests that include a shared location also appear on the map.

- **Finding places:** stop locations come from OpenStreetMap Nominatim, or from Google Geocoding when `MAPS_API_KEY` is set. Results are cached. Places that can't be found are drawn near the destination and labelled approximate.
- **Map settings:** `MAP_TILE_URL` and `NOMINATIM_URL` point the map at your own servers. The public OpenStreetMap servers only allow light use.

### Approval workflow

1. The agency creates a trip and assigns a guide. The guide is notified.
2. The guide plans the stops, by voice or with the agent, and says “submit the plan for approval.” The agency is notified.
3. The agency says “approve the plan,” or asks for changes. Approval issues the tourist joining code and makes the trip active.
4. Tourists join with that code. Before approval, the code is refused.

### Alerts and calls

- **Alerts:** when a tourist says “I need help…”, the guide and the agency are both notified. Each sees a banner, hears the alert read aloud, and gets an entry in the 🔔 list. A shared location goes to the guide only.
- **Live call:** a tourist says “call my guide”, or a guide says “call Meera.” The other person hears it ring and says “answer.” Each person then just speaks their own language. Wisper translates every sentence, reads it aloud to the listener, and shows both the original and the translation. Say “end call” to hang up.

### Demo accounts

With no agency credentials configured, Wisper seeds four sample trips:

| Account | Code | Trip stage |
|---|---|---|
| Agency | `demo` | Sees all four trips |
| Guide | `GUIDE-JAIPUR` | Live trip with travellers and an open help alert |
| Guide | `GUIDE-GOA` | Newly assigned, needs a plan |
| Guide | `GUIDE-VARANASI` | Plan submitted, awaiting agency approval |
| Tourist | `JAIPUR` | Join the live trip with any name |

A Kerala trip is also seeded as already completed; it has no sample login. To start over, clear the database tables (`TRUNCATE trips, sessions, requests, registrations`) and restart the web service.
