# ARCHITECTURE.md

## System Architecture — Voice-First Intelligent Travel Platform

This document describes the platform conceptually and technically, independent of
whether it's built on Bubble (see `BUBBLE_PRODUCTION_PLAN.md`) or as a custom-coded
stack (see `TECH_STACK.md` / `INSTALLATION.md`). Both implementations follow this
same architecture.

---

## 1. High-Level System Diagram

```
┌───────────────────┐   ┌───────────────────┐   ┌───────────────────┐
│  Agency Dashboard  │   │   Guide Dashboard  │   │ Tourist Dashboard  │
│  (web)             │   │  (web / mobile)    │   │  (web / mobile)    │
└─────────┬──────────┘   └─────────┬──────────┘   └─────────┬──────────┘
          │                        │                        │
          └────────────────────────┼────────────────────────┘
                                    │
                          ┌─────────▼─────────┐
                          │    API Gateway /    │
                          │  Real-time Layer    │ (WebSocket / live data)
                          └─────────┬─────────┘
                                    │
   ┌───────────────┬────────────────┼────────────────┬───────────────┐
   │               │                │                │               │
┌──▼──────────┐ ┌──▼──────────┐ ┌───▼────────┐ ┌─────▼──────┐ ┌──────▼──────┐
│ Trip &       │ │ Voice        │ │ Translation │ │ Notification│ │ Shared Data  │
│ Itinerary    │ │ Pipeline     │ │ Service     │ │ / Reminder  │ │ Store        │
│ Service      │ │ (STT→NLU→TTS)│ │             │ │ Service     │ │ (DB)         │
└─────┬────────┘ └──────┬───────┘ └─────┬──────┘ └──────┬──────┘ └──────┬──────┘
      │                 │                │               │               │
      └─────────────────┴────────────────┴───────────────┴───────────────┘
                                    │
                          ┌─────────▼─────────┐
                          │ External Providers  │
                          │ (STT / TTS / Transl. │
                          │  / Maps / Weather)   │
                          └─────────────────────┘
```

---

## 2. Components

### 2.1 Dashboards

| Dashboard | Primary users | Key actions |
|---|---|---|
| Agency Dashboard | Travel agencies | Create trips, assign guides, generate joining codes, monitor trip status across all active groups |
| Guide Dashboard | Tour guides | Plan itinerary by voice, approve AI-suggested changes, view/resolve Help Requests, trigger announcements |
| Tourist Dashboard | Tourists | Large mic button, shared itinerary, live translation, automatic reminders, one-tap Help |

Each dashboard follows the same interaction principle: **one primary action (the mic
button), a small set of secondary, glanceable information.**

### 2.2 Voice Pipeline

```
Speech In → Speech-to-Text (STT) → Intent/Entity Extraction (NLU) → Action/Service call
                                                                            │
Speech Out ← Text-to-Speech (TTS) ← Response Generation ───────────────────┘
```

- **STT**: converts spoken audio to text, tagged with the speaker's known preferred
  language; handles natural code-mixed speech.
- **NLU**: classifies intent (`plan_trip`, `adjust_schedule`, `ask_question`,
  `request_help`, `translate`, `join_trip`) and extracts entities (place, time,
  delay duration, language name).
- **Response generation**: composes the reply in the correct language and register,
  then renders it as both text (always shown) and audio (TTS).
- **Low-confidence handling**: if STT/NLU confidence is below threshold, the system
  asks the user to repeat rather than guessing and acting incorrectly.

### 2.3 Trip & Itinerary Service

- Converts a guide's spoken trip description into a structured, time-sequenced
  itinerary, factoring in distance, travel time, visiting hours, traffic, and
  weather (via external APIs, or clearly labeled simulated data when no key is
  configured).
- Itinerary is stored as structured records (not free text), so a single delay event
  can cascade automatically through every remaining stop.
- Every itinerary and every change requires explicit guide approval before it is
  broadcast to tourists — the system proposes, the guide confirms.

### 2.4 Translation Service

- Live two-way voice translation between any two of the 8 supported languages.
- Two use cases: (a) tourist ↔ platform, for commands and questions; (b) tourist ↔
  local person, for real-world conversations (markets, directions, etc.).

### 2.5 Notification / Reminder Service

- Continuously watches the active itinerary for each trip.
- Fires reminders ahead of scheduled activities (e.g., 15 minutes before departure).
- Immediately recalculates all pending reminders whenever the schedule changes, so
  nothing is sent against a stale plan.
- Delivers in each recipient's preferred language; tracks delivery success against
  the 95% target in `DEFINE.md`.

### 2.6 Shared Data Store

- Single source of truth for trips, itineraries, user language preferences, and
  group membership.
- All three dashboards read from and write to this store; a change approved by a
  guide is visible everywhere else immediately (via live queries or WebSocket
  push, depending on implementation).

### 2.7 Location / Help Flow

- A tourist can ask "Where should I meet my group?" and receive the next meeting
  point and time, with an optional directions link.
- With explicit, revocable permission, a tourist's location can be shared with the
  guide specifically to help reconnect a separated tourist with the group.

---

## 3. Data Flow Example — "We are running 30 minutes late"

1. Guide speaks the delay instruction into the mic.
2. Voice Pipeline: STT → transcript → NLU → `intent=adjust_schedule, delay=30min`.
3. Guide confirms the parsed instruction (one-tap confirm, per the "confirm
   important details" requirement).
4. Trip & Itinerary Service shifts every remaining itinerary item's start/end time
   by 30 minutes and logs the change.
5. Notification Service cancels stale pending reminders and schedules new ones at
   the adjusted times.
6. Translation Service renders the update message into each tourist's preferred
   language; Notification Service pushes it (text + voice) to every tourist on the
   trip simultaneously.
7. Each Tourist Dashboard updates its itinerary view in real time via the shared
   data store / live connection.

---

## 4. Offline & Reliability Considerations

- Essential trip info (itinerary, meeting points, emergency contact) is cached
  locally on-device, so it's available without connectivity.
- Any external dependency that is mocked rather than live (weather, traffic,
  translation without a configured key) is clearly labeled **"(simulated)"** in the
  UI — never silently wrong.
- Important instructions are always confirmed back to the user before being acted
  on, and shown as text alongside the spoken version.
- Requests made while offline are queued client-side and retried automatically once
  connectivity returns.

## 5. Scalability Notes

- Trips, itineraries, and reminders are scoped per-trip, so load scales linearly
  with the number of concurrently active trips rather than total user count.
- The reminder-checking process runs on a short interval (e.g. every 60 seconds)
  scanning only `Upcoming` items with unmet reminder conditions, keeping each run
  cheap even as trip count grows.
- Voice pipeline calls (STT/TTS/Translation) are the main external dependency and
  the main latency/cost driver; these are the first components to monitor and, if
  needed, cache or batch as usage grows.

## 6. Security & Privacy Boundaries

- A tourist can only see data for trips they belong to.
- A guide can only see/edit trips assigned to them.
- An agency can only see its own guides and trips.
- Location data is collected only on explicit request (Help flow) and only shared
  with the relevant guide, never stored longer than needed for that trip.
