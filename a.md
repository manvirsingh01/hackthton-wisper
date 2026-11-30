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

## 3. Current Workspace Status

- `static/style.css` has been rewritten with an initial sidebar, calendar grid, detail panel, and assistant panel layout.
- The remaining changes in `static/app.js`, `static/index.html`, `static/sw.js`, `providers.py`, `server.py`, and tests have **not** been completed yet because building was paused when you asked for `a.md`.
