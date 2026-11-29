# DEFINE.md

## Voice-First Intelligent Travel and Tourism Platform — Problem & Product Definition

---

## 1. The Problem

When people travel in groups, a large share of their time and energy goes into
**coordinating with each other** rather than experiencing the trip. This happens
multiple times a day, every day of a trip, and is sharpest in a country like India
where language, accent, and local custom change from state to state.

| Pain point | Who feels it | How often |
|---|---|---|
| Repeated phone calls to explain meeting points | Guides | Several times/day |
| Manually re-explaining a schedule change to each tourist | Guides | Every delay/change |
| Not understanding the local language | Tourists | Constantly |
| Not knowing what's happening next / where to go | Tourists, esp. elderly | Hourly |
| Getting separated from the group with no easy way to reconnect | Tourists | Occasionally, high-stress when it happens |
| Manually building an itinerary from scratch | Guides / Agencies | Once per trip, but time-consuming |
| Typing into an app while walking, carrying luggage, in a crowd | All users | Constantly — this is why voice-first matters |

## 2. The Solution

A voice-first platform connecting **travel agencies, tour guides, and tourists** in
one shared system:

1. **Intelligent trip planning** — the guide describes the trip by voice; the
   platform turns it into a realistic, approved itinerary.
2. **Real-time coordination** — delays and changes are applied once and broadcast to
   everyone automatically, in each person's own language.
3. **Personal travel companion** — tourists can ask the platform everyday questions
   instead of calling the guide.
4. **Language-barrier removal** — live two-way voice translation between tourists,
   guides, and local people.
5. **Proactive reminders** — the platform tells people what's next before they have
   to ask, and adjusts automatically when plans change.

Voice is the primary interaction method throughout, because travellers are usually
walking, carrying luggage, or exploring — not sitting down to type into menus.

## 3. Target Users & Personas

| Persona | Description | Primary need from the platform |
|---|---|---|
| **Aarav, Tour Guide** | Manages a group of 10–20 tourists across a multi-day itinerary | Plan/adjust schedules by voice instead of typing; stop fielding repetitive calls |
| **Meena, Travel Agency Owner** | Runs a small agency with a handful of guides | One dashboard to see all active trips and guides, less admin overhead |
| **Mr. & Mrs. Rao, Elderly Domestic Tourists** | Travelling to a state where they don't speak the local language | Simple voice interface, no menus, reassurance about what's happening next |
| **Sophie, International Tourist** | Visiting India for the first time, speaks only English | Live translation with locals, confidence she won't get lost or left behind |
| **Local shopkeeper / guide-side local contact** | Doesn't speak the tourist's language | Natural two-way conversation without either side learning a new language |

## 4. Supported Languages

English, Hindi, Punjabi, Tamil, Telugu, Kannada, Marathi, Bengali — including natural
**code-mixed speech** (e.g. "Kal morning 9 baje temple jaana hai"). Each user's
preferred language is captured once at onboarding and remembered for the rest of the
trip; it can be changed at any time from the dashboard.

## 5. Who Benefits, and Roughly How Many

| Group | Benefit | Year-1 target |
|---|---|---|
| Tourists | Independence, confidence, fewer missed activities | ~5,000 |
| Tour guides | Less manual coordination, more time guiding | 50 |
| Travel agencies | Centralized trip management, lower admin load | 10 |
| Local communities / small businesses | Easier interaction with tourists via live translation | Indirect, unmeasured in Y1 |

Plan is to expand across India in subsequent years as the model is proven.

## 6. What Changes Compared to Today

| Today | With the Platform |
|---|---|
| Tourist calls the guide or digs through WhatsApp for info | Tourist simply asks the platform, in their own language |
| Guide tells each tourist individually about a delay | Platform broadcasts the update to everyone automatically, translated |
| Guide spends much of the day on logistics | Guide spends more time actually guiding — stories, context, knowledge |
| Language barrier blocks interaction with locals | Live voice translation makes it a non-issue |
| A separated tourist has no quick way to reconnect | One tap for help, optional location share, guide notified instantly |

## 7. Success Metrics

| Metric | Target | How it's measured |
|---|---|---|
| Guide time spent on manual coordination | ↓ 40% | Guide self-report + call/message log comparison, pre vs post |
| Missed activities / late arrivals | ↓ 50% | Itinerary completion logs vs planned schedule |
| Reminder & schedule-update delivery rate | ≥ 95% | `Reminder.delivered` tracking in the data layer |
| Voice request success rate (intent correctly understood & actioned) | ≥ 90% | `VoiceRequest` log analysis, sampled and reviewed |
| Tourist/guide satisfaction | ≥ 85% positive | Post-trip in-app feedback prompt |
| Qualitative | — | Tourists report feeling more independent, confident, supported |

## 8. Main Risks & Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Background noise in markets/buses/attractions | Misheard commands | Noise handling in STT config; platform politely asks to repeat when confidence is low |
| Regional accents / pronunciation variation | Lower recognition accuracy | Train/select STT models with regional accent coverage; allow manual text fallback |
| Poor or intermittent connectivity | Missed instructions, failed requests | Cache essential trip info offline; queue requests and retry when connection returns |
| Mixed-language commands misparsed | Wrong intent/entity extraction | NLU layer explicitly designed and tested for code-mixed input |
| Over-trust in automated instructions | Tourist acts on a misunderstood instruction | Always confirm important details (time, place) before acting; show text alongside voice |
| Privacy concerns around location sharing | Tourist reluctance, legal exposure | Location sharing is explicit opt-in, per-request, and revocable at any time |

## 9. Non-Goals (Explicitly Out of Scope for v1)

- Payments / booking of tickets, hotels, or transport.
- Full social features (tourist-to-tourist messaging beyond the group).
- Offline-first voice recognition (STT still requires connectivity; only itinerary
  and emergency info are cached offline).
- Guide/agency analytics beyond the core success metrics in Section 7.
