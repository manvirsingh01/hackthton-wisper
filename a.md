# Wisper Upgrade Requirements (`a.md`)

This document captures everything you asked me to do for the Wisper project.

---

## 1. Documentation Reviewed First

You asked me to read all the project markdown files before making changes:
- `AGENTS.md`
- `WISPER_PROJECT_HISTORY.md`
- `README.md`
- All files inside `all md/`:
  - `DEFINE.md`
  - `ARCHITECTURE.md`
  - `TECH_STACK.md`
  - `BUBBLE_PRODUCTION_PLAN.md`
  - `INSTALLATION.md`
  - `WISPER_VOICE_QA.md`
  - `OLLAMA_GEMMA4_INTEGRATION.md`

---

## 2. Core Changes You Asked Me to Build

### A. Sidebar Navigation for All Sections & Domains
- Move all the different controls, tools, forms, and tiles out of the single long scrollable page and organize them into a **left sidebar**.
- Organize sidebar tabs specifically for each of the **3 user domains**:
  1. **Travel Agency** (e.g., Calendar, Trips & Creation, Guides & Roster, Group & Help Alerts, Metrics & Analytics)
  2. **Tour Guide** (e.g., Calendar, Itinerary & Planning, Announcements & Alerts, Group & Help Inbox, Two-Way Translation, Feedback & Metrics)
  3. **Tourist** (e.g., Calendar, Itinerary & Next Stop, Two-Way Translation, Updates & Reminders, Help & Feedback)
- **Clicking any item in the sidebar** opens that specific tab/section for the user's active domain.

### B. Main Screen as a Proper Color-Coded Calendar with Date-Time Blocks
- Make the **main screen** of every dashboard a **Calendar** where all trip and schedule information is stored and displayed visually.
- Include **proper date-time blocks** (showing exact start times, end times, durations, and time slots — e.g., Month view, Week time-grid view, and Day timeline view).
- Use **different colors** on the calendar to clearly indicate:
  - **Ongoing / Active** trips and stops happening right now
  - **Upcoming** trips and scheduled future stops
  - **Planning / Draft** trips and proposed plans
  - **Completed** trips and finished stops
  - **Cancelled** trips
  - **Activity categories / alerts** (e.g., Sightseeing, Meal, Shopping, Travel, Meeting Point, Free Time, Help Alerts)
- Display all relevant trips, current statuses, upcoming schedules, and details scoped to the user's respective domain (Agency sees all agency trips and guides; Guide sees their assigned trip schedule and batch proposals; Tourist sees their trip itinerary and next meeting).

### C. Gemini-Powered Assistant for Each Role (Using `.env` Key)
- Use the **Gemini API integration** with the `GEMINI_API_KEY` configured in `.env`.
- Power a domain-aware assistant that manages the work of each person across **all 3 roles** and **every sidebar section/tab**:
  - **Answers all questions** users ask within their respective domain using live trip, schedule, and calendar data.
  - **Asks follow-up questions** when information is missing for an action (e.g., trip dates, guide details, stop times) and suggests logical next steps after answering.
  - Understands and operates actions across all tabs, even when the user is currently looking at the Calendar or another tab.

### D. Complete Voice-Based Operation
- Make the entire workflow operable **completely by voice** across all 3 domains:
  - Voice role selection and sign-in/registration.
  - Voice navigation between sidebar tabs and calendar views/dates.
  - Voice creation/management of trips, guides, stops, delays, announcements, translations, help requests, attendance, and feedback.
  - Hands-free conversational mode with spoken replies (TTS) and voice confirmation before executing important changes.
  - Keep typed/manual controls available as a fallback when needed.

---

## 3. Current Workspace Status (2026-11-30)

All four requirements are implemented. Automated checks pass: 26 Python tests and 15 Node tests.

| Requirement | Status |
|---|---|
| A. Sidebar per role | Done. Agency, guide and tourist each get their own sections. Clicking a section, saying it (“open metrics”), or asking the assistant opens it. |
| B. Colour-coded calendar | Done. Month, week and day views. Week and day views use hourly time slots. Blocks show start, end and duration. Each block's left edge shows its status: Ongoing, Upcoming, Planning/draft, Completed or Cancelled. Its tint shows the activity category: Sightseeing, Meal, Shopping, Travel, Meeting Point, Free Time or Help Alert. The calendar also has a colour key, today highlight, status summary cards and a click-to-open event detail. Each role sees only the trips it is allowed to see. |
| C. Gemini assistant | Done. It answers using live trip data, asks follow-up questions for missing details, and can act on any section from any tab. If the primary model is busy or slow, it tries the models in `GEMINI_FALLBACK_MODELS` in order. Replies are constrained with a JSON schema. |
| D. Voice operation | Done. Role choice, sign-in and registration work by voice. So do section and calendar navigation (“next week”, “day view”, “2026-12-07”) and all form actions, each confirmed by voice. Hands-free mode reads replies aloud (Sarvam, Gemini, or the device voice). Typed controls remain as a fallback. |

Still open: physical-microphone and audible-output checks from `WISPER_VOICE_QA.md`.

The visual design now follows `design.md`:
- earthy palette and paper-toned surfaces
- full-page scenic background with a bus driving across the welcome screen
- calm microphone that becomes an animated orb only while listening
- trip overview card and a central route with alternating stop cards. The bus marker is placed by completed stops plus the active stop's elapsed time.
- reduced-motion support and visible keyboard focus

Later additions:
- **Agent mode.** The assistant turns an instruction into steps on screen and runs them after you confirm. It can create a fully planned trip with real stops, add stops, rename, assign a guide, set status, delay, announce, or open a screen.
- **Names and codes.** New trips get meaningful names and readable joining codes.
- **Trip details.** Clicking a trip on the calendar opens a drawer with Overview, Itinerary, Guide & contact, Help & alerts, and Ask Wisper tabs.
- **Live map.** A new section in every role's sidebar shows the current status of each plan on an OpenStreetMap map, with route progress and the bus position.

Latest round:
- **Approval workflow.** The agency assigns a guide, the guide plans and submits, the agency approves, and then the tourist code is issued. The server refuses tourist joins before approval.
- **Alerts.** Tourist alerts notify both the agency and the guide. A notification bell, spoken alerts and banners cover alerts, approvals, assignments and calls.
- **Live call.** Guides and tourists can call each other. Each speaks their own language, and Wisper translates and reads every sentence aloud.
- **Layout.** The assistant and its full history live in the left sidebar under the navigation. Surfaces are translucent, and forms sit under “Manual controls” so voice comes first.
- **Demo data.** The old data was removed and four fresh demo trips seeded, one per workflow stage.

Note: `TECH_STACK.md` asks for a black-and-white UI. `design.md` and this file are newer, so the app follows them.
