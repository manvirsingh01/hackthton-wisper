# BUBBLE_PRODUCTION_PLAN.md

## Voice-First Intelligent Travel Platform — Production Build Plan (Bubble.io)

This is the detailed, build-ready plan for implementing the platform on **Bubble.io**
as a real, publishable app — not just a prototype. It covers the full data model,
every workflow step-by-step, the API/plugin setup, the design system, and a
launch-readiness checklist.

---

## 1. App Structure at a Glance

```
┌───────────────────────────────────────────────────────────────────┐
│                         BUBBLE APPLICATION                        │
│                                                                     │
│  Pages                 Data Types             External Services    │
│  ───────               ───────────            ─────────────────    │
│  login-join             User                   Speech-to-Text API  │
│  agency-dashboard        TravelAgency           Text-to-Speech API  │
│  guide-dashboard         Trip                   Translation API     │
│  tourist-dashboard        ItineraryItem          Maps/Distance API  │
│  trip-detail              Reminder               Weather API        │
│  help-center               ScheduleChangeLog                       │
│                              VoiceRequest                           │
│                               HelpRequest                           │
│                                TranslationSession                   │
│                                                                     │
│  Backend Workflows (API Workflows, scheduled & recursive)           │
│  Build Itinerary · Apply Delay · Recalculate Reminders ·            │
│  Check Upcoming Activities · Notify Tourists · Resolve Help Request │
└───────────────────────────────────────────────────────────────────┘
```

---

## 2. Data Model

### 2.1 `User` (Bubble's built-in User type, extended)

| Field | Type | Notes |
|---|---|---|
| role | text (option set: Agency, Guide, Tourist) | Set at signup/join |
| full_name | text | |
| phone | text | |
| preferred_language | text (option set: English, Hindi, Punjabi, Tamil, Telugu, Kannada, Marathi, Bengali) | Captured during onboarding |
| current_trip | Trip | The trip the user is currently part of (tourist/guide) |
| agency | TravelAgency | Only for Agency-role users |
| last_known_location | geographic address | Updated only with explicit consent |
| last_active | date | For "online/offline" indicator |

### 2.2 `TravelAgency`

| Field | Type |
|---|---|
| name | text |
| contact_email | text |
| guides | list of User |
| trips | list of Trip |

### 2.3 `Trip`

| Field | Type | Notes |
|---|---|---|
| name | text | e.g. "Jaipur Group — Nov 2026" |
| agency | TravelAgency | |
| guide | User | |
| destination | text | |
| start_date / end_date | date | |
| joining_code | text | Unique, 6-character alphanumeric |
| status | text (option set: Planning, Active, Completed, Cancelled) | |
| tourists | list of User | |
| itinerary | list of ItineraryItem | |

### 2.4 `ItineraryItem`

| Field | Type | Notes |
|---|---|---|
| trip | Trip | |
| day_number | number | |
| place_name | text | |
| location | geographic address | For maps/directions |
| start_time / end_time | date | Recalculated on delay |
| activity_type | text (option set: Travel, Sightseeing, Meal, Shopping, Free Time, Meeting Point) | |
| instructions | text | What tourists should do/expect |
| status | text (option set: Upcoming, Current, Completed, Skipped) | |
| reminder_sent | yes/no | Prevents duplicate reminders |

### 2.5 `Reminder`

| Field | Type |
|---|---|
| trip | Trip |
| itinerary_item | ItineraryItem |
| scheduled_time | date |
| message_text | text |
| language | text |
| delivered | yes/no |

### 2.6 `ScheduleChangeLog`

| Field | Type |
|---|---|
| trip | Trip |
| changed_by | User (Guide) |
| description | text |
| delay_minutes | number |
| timestamp | date |

### 2.7 `VoiceRequest` (audit/debug log of every voice interaction)

| Field | Type |
|---|---|
| user | User |
| trip | Trip |
| raw_transcript | text |
| detected_language | text |
| intent | text (option set: plan_trip, adjust_schedule, ask_question, request_help, translate, join_trip) |
| entities_json | text (JSON string) |
| response_text | text |
| timestamp | date |

### 2.8 `HelpRequest`

| Field | Type |
|---|---|
| tourist | User |
| trip | Trip |
| status | text (option set: Open, Resolved) |
| location_shared | geographic address |
| opened_at | date |
| resolved_by | User (Guide) |
| resolved_at | date |

### 2.9 `TranslationSession`

| Field | Type |
|---|---|
| trip | Trip |
| participant_a | User |
| participant_b | text (may be a local person, not a platform user) |
| language_a / language_b | text |
| active | yes/no |
| started_at | date |

---

## 3. Privacy Rules (Bubble "Privacy" tab)

| Data Type | Rule |
|---|---|
| Trip | Visible to: assigned Guide, tourists in `tourists` list, and the owning Agency |
| ItineraryItem | Visible only to users who can see the parent Trip |
| HelpRequest | Visible only to the tourist who created it and the Trip's Guide |
| User | A user can only edit their own profile; Agencies can view (not edit) their Guides |
| VoiceRequest | Visible only to the user who made the request (for support/debugging, Agency admins can view in bulk) |

---

## 4. Pages & Reusable Elements

| Page | Purpose |
|---|---|
| `login-join` | Role selection → Agency login, Guide login, or Tourist "Enter joining code" |
| `agency-dashboard` | List of trips, "Create Trip" button, guide roster |
| `trip-detail` (agency/guide view) | Itinerary builder/approval, tourist list, joining code display |
| `guide-dashboard` | Active trip summary, mic button for planning/adjusting, Help Requests inbox |
| `tourist-dashboard` | Mic button, current/next activity, shared itinerary, "Help" button, language tag |

**Reusable Elements**
- `RU-Header` — logo, language indicator (tappable), connection status
- `RU-MicButton` — states: idle / listening / processing / speaking (border animation only, no color change)
- `RU-ItineraryCard` — one row per itinerary item: time, place, status icon
- `RU-ReminderBanner` — top-of-screen banner, auto-dismiss after 8s
- `RU-HelpRequestRow` — used in Guide's Help inbox
- `Popup-CreateTrip`, `Popup-LanguageSelect`, `Popup-ConfirmLocationShare`

---

## 5. Detailed Workflows

### 5.1 Trip Creation (Agency)
1. Agency clicks **Create Trip** → `Popup-CreateTrip` opens.
2. Fields: trip name, destination, guide (dropdown, search `User` where `role = Guide` and `agency = Current User's agency`), start/end date.
3. Workflow **"Create Trip"**:
   - Create a new `Trip` thing.
   - Set `joining_code` = result of a "generate random string" action (6 chars, uppercase + digits), checked for uniqueness via a conditional re-roll.
   - Set `status = Planning`.
   - Add Trip to Agency's `trips` list.
4. Navigate to `trip-detail`, display joining code prominently with a **Copy** button.

### 5.2 Tourist Joins a Trip
1. Tourist opens app → `login-join` → "Enter joining code" input.
2. Workflow **"Join Trip"**:
   - Search `Trip` where `joining_code = Input's value`.
   - If none found → show inline error "Code not recognized, please check with your guide."
   - If found → navigate to `Popup-LanguageSelect`.
3. **Language capture** (voice-first):
   - Platform plays/shows: "Which language would you prefer to communicate in?"
   - Tourist taps mic, speaks a language name → audio sent via API Connector to STT.
   - Backend workflow **"Detect Language Choice"** parses the transcript against the 8 supported languages (simple keyword match + fallback to NLU call if ambiguous).
   - Set `Current User's preferred_language`.
4. Add Current User to `Trip's tourists` list; set `Current User's current_trip = Trip`.
5. Navigate to `tourist-dashboard`.

### 5.3 Itinerary Planning by Voice (Guide)
1. Guide taps `RU-MicButton` on `trip-detail`, speaks the plan (e.g. "Two days in Jaipur, Amber Fort, Hawa Mahal, City Palace, and shopping time").
2. On release: audio → **STT API Connector call** → transcript.
3. Transcript + trip context (destination, number of days) → **AI/NLU API Connector call** (LLM endpoint) → returns a structured JSON array of proposed stops with estimated durations.
4. Backend workflow **"Build Itinerary"**:
   - For each JSON stop: create an `ItineraryItem`, linked to the Trip.
   - Call **Maps/Distance Matrix API Connector** to estimate travel time between consecutive stops (falls back to a static average-travel-time table if no key is configured — UI shows "(simulated)").
   - Call **Weather API Connector** for the trip dates (same fallback behavior).
   - Compute `start_time`/`end_time` for each item sequentially from a guide-set day-start time.
5. Display draft itinerary on screen with **Edit** (manual field edit) and **Approve** buttons.
6. On **Approve**:
   - Set `Trip.status = Active`.
   - Trigger backend workflow **"Schedule Reminders"** (see 5.5).
   - Push the itinerary to every tourist's dashboard in real time (Bubble's "Do a search for" + live-updating elements refresh automatically when data changes).

### 5.4 Schedule Change Mid-Trip
1. Guide speaks: "We are running 30 minutes late, adjust the remaining schedule and inform everyone."
2. STT → transcript → NLU call returns `intent = adjust_schedule`, `entity.delay_minutes = 30`.
3. Guide reviews a one-line confirmation ("Delay all remaining stops by 30 minutes?") and taps **Confirm** — this satisfies the "confirm important details" requirement.
4. Backend workflow **"Apply Delay"**:
   - Search `ItineraryItem` where `trip = Trip` and `start_time > Current date/time` and `status != Completed`.
   - For each: add `delay_minutes` to `start_time` and `end_time`.
   - Create a `ScheduleChangeLog` entry.
5. Trigger backend workflow **"Recalculate Reminders"**:
   - Delete/cancel any not-yet-sent `Reminder` things tied to the affected items.
   - Re-create `Reminder` things at the new times.
6. Trigger backend workflow **"Notify All Tourists"**:
   - For each tourist in `Trip.tourists`: compose the message in English, call **Translation API Connector** to render it in `preferred_language`, call **TTS API Connector**, and push it (push notification + live banner via `RU-ReminderBanner`).

### 5.5 Automatic Reminders (scheduled backend workflow)
1. A recurring backend workflow **"Check Upcoming Activities"** is scheduled via Bubble's "Schedule API Workflow" to re-trigger itself every 60 seconds while any Trip is Active.
2. Logic each run:
   - Search `ItineraryItem` where `status = Upcoming`, `reminder_sent = no`, and `start_time` is between (now) and (now + 15 minutes).
   - For each match: create a `Reminder`, compose message ("We will be leaving in 15 minutes. Please collect your belongings..."), translate + TTS per tourist's language, push notification, set `reminder_sent = yes`.
   - Separately: search `ItineraryItem` where `start_time <= now` and `status = Upcoming` → set `status = Current`; set the previous Current item (if any) to `Completed`; push an "activity started" notification with instructions.

### 5.6 Personal Companion Q&A
1. Tourist taps mic: "Where should I meet my group?"
2. STT → NLU → `intent = ask_question`, `entity.topic = meeting_point`.
3. Backend workflow **"Answer Query"**:
   - Find the Trip's current or next `ItineraryItem` of `activity_type = Meeting Point` (or the next item generally).
   - Compose answer ("Your group is meeting at the main entrance at 4 PM. Would you like directions?").
   - Translate + TTS in tourist's language; display text + play audio.
4. If tourist says/taps "yes" to directions → open `RU-ItineraryCard`'s linked Maps element with the stop's `location`.

### 5.7 Help / Separated From Group
1. Tourist taps **Help** (always visible) or says "I'm lost."
2. Workflow **"Raise Help Request"**:
   - Create `HelpRequest` (`tourist = Current User`, `trip`, `status = Open`, `opened_at = now`).
   - `Popup-ConfirmLocationShare` asks permission to share location.
   - If granted: capture via Bubble's built-in geolocation element → save to `location_shared`.
3. Backend workflow **"Notify Guide of Help Request"**: push notification to the Trip's Guide; add row to Guide's Help inbox (`RU-HelpRequestRow`), sorted Open-first.
4. Guide can view the tourist's location on a map, call/message them, then mark `status = Resolved`, `resolved_by`, `resolved_at`.

### 5.8 Live Two-Way Voice Translation
1. Either user starts a `TranslationSession` (trip, participant_a/b, language_a/b).
2. Loop while session is `active = yes`:
   - Speaker A talks → STT (language_a) → Translation API (to language_b) → TTS (language_b) → played aloud.
   - Speaker B replies → STT (language_b) → Translation API (to language_a) → TTS (language_a) → played aloud.
3. Session ends on explicit "End" tap or after 5 minutes of inactivity (checked by a scheduled workflow).

---

## 6. External Services via Bubble's API Connector

| Service | Purpose | Fallback behavior if key not set |
|---|---|---|
| Speech-to-Text | Convert voice to text, per-language | Mic button shows "Voice input unavailable — key not set" |
| Text-to-Speech | Convert responses to voice | Falls back to text-only banner display |
| Translation | Cross-language text translation | Shows original language text with a "(translation unavailable)" tag |
| Maps / Distance Matrix | Travel time between stops, directions | Uses a static average-speed estimate, labeled "(simulated)" |
| Weather | Factor conditions into itinerary timing | Uses a neutral default, labeled "(simulated)" |

All API Connector calls are wrapped in a shared backend workflow **"Safe External Call"**
that checks whether the relevant key exists before calling, so the app never crashes
on a missing key — it degrades gracefully instead.

---

## 7. Required Plugins

- **API Connector** — all external API calls above.
- **Audio/Media Recorder plugin** — captures mic input as a file/blob for STT.
- **Push Notifications** (e.g. OneSignal plugin, or PWA native push) — reminders and alerts.
- **Geolocation** — Bubble's built-in "Get geographic location" for Help Requests.
- **Google Maps element** — directions and location display.
- **Scheduler** — Bubble's native "Schedule API Workflow" / "Schedule API Workflow on a list" for recurring reminder checks.

---

## 8. Design System (Black & White, carried into Bubble's Style tab)

| Bubble Style | Value |
|---|---|
| Page background | `#FFFFFF` |
| Primary text style | `#000000`, system font, 18–20px |
| Secondary text style | `#555555` |
| Divider/border style | `#CCCCCC` |
| Primary button (Mic) | Black fill `#000000`, white icon, circular, min. 96px diameter |
| Secondary button | White fill, black 1px border, black text |
| Disabled state | `#AAAAAA` text/border, no fill change |

No color is used to convey status (no red/green/yellow) — status is always text or
icon-based. Responsive engine is enabled with mobile-first breakpoints, since the
app is meant to be used one-handed, while walking.

---

## 9. Production-Readiness Checklist

- [ ] All API Connector calls wrapped in the "Safe External Call" pattern (no hard crash on missing keys).
- [ ] Privacy rules applied to every data type (section 3) before going live.
- [ ] Separate **Development** and **Live** environments in Bubble; keys configured per-environment.
- [ ] Backend workflows (`Check Upcoming Activities`, delay/translation workflows) tested under concurrent trips.
- [ ] Rate-limit / debounce on the mic button to avoid duplicate STT calls.
- [ ] Offline cache: itinerary + emergency contact stored client-side (e.g. via a lightweight local-storage plugin) for low-connectivity use.
- [ ] Consent flow for location sharing is explicit and revocable.
- [ ] Load test with realistic concurrency (target: 50 guides × ~15 tourists per trip active simultaneously).
- [ ] Seed realistic sample trip data (per earlier `INSTALLATION.md`) for demos/testing.
- [ ] Analytics on the 5 success metrics from `DEFINE.md` (coordination time saved, missed-activity rate, reminder delivery rate, voice-request success rate, satisfaction feedback).
- [ ] Backup/export plan for Trip and User data (Bubble's data export or scheduled backend export workflow).

---

## 10. How This Maps Back to the Earlier Docs

- **DEFINE.md** — unchanged: still the source of truth for problem, users, and success metrics.
- **ARCHITECTURE.md** — the conceptual version of what Section 1–2 here implement concretely in Bubble.
- **TECH_STACK.md** — the black & white design rules there map directly to Section 8 here; swap the Docker/Node/Postgres stack for Bubble + its API Connector integrations when building on Bubble instead of a custom-coded stack.
- **INSTALLATION.md** — applies if/when a custom-coded version is built for the hackathon's Docker requirement; this document is the Bubble-specific build path instead.
