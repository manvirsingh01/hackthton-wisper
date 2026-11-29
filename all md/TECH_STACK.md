# TECH_STACK.md

## 1. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | React (web), responsive for mobile browsers | Large mic button, minimal screens |
| Backend / API | Node.js (Express) or Python (FastAPI) | Simple REST + WebSocket API |
| Real-time updates | WebSockets | Pushes schedule changes/reminders to all connected dashboards instantly |
| Database | PostgreSQL | Shared source of truth for trips, itineraries, users |
| Speech-to-Text | Pluggable provider (e.g. cloud STT API) | Falls back to "key not set" message if no key provided |
| Text-to-Speech | Pluggable provider | Same fallback behavior |
| Translation | Pluggable provider | Same fallback behavior |
| Traffic / Weather | Simulated by default | Clearly labeled "(simulated)" in UI unless a real key is supplied |
| Containerization | Docker + Docker Compose | One command (`docker-compose up`) starts everything |
| Auth | Simple joining-code based session (no account system required for tourists) | Keeps onboarding voice-first and frictionless |

**Design principle:** every external, paid, or key-gated service is optional at
startup. The app must run and show its main screen with zero keys configured.

## 2. Design Guide — Black & White, Simple

The UI is intentionally plain: no color accents, no decorative graphics, no
"traffic-light" status colors. Just black, white, and shades of gray, so the
interface stays calm and legible for elderly users and first-time tech users.

### 2.1 Palette

| Role | Value |
|---|---|
| Background | `#FFFFFF` |
| Primary text | `#000000` |
| Secondary text / muted | `#555555` |
| Borders / dividers | `#CCCCCC` |
| Disabled / inactive | `#AAAAAA` |
| Inverted surface (e.g. active mic button) | `#000000` background, `#FFFFFF` text/icon |

No red/green/yellow status colors. Status is communicated with text and icons
(✓, !, ⟳), not color.

### 2.2 Typography

- One typeface, system default sans-serif (e.g. system-ui), for fast loading and
  broad language/script support.
- Large base font size (18–20px minimum) for readability while walking or for
  elderly users.
- Clear hierarchy: large bold for the current activity, medium for itinerary items,
  small gray for secondary metadata (time, location).

### 2.3 Layout Principles

- One primary action per screen: the large circular microphone button, centered.
- Secondary information (itinerary, next activity, help button) is listed below,
  never competing visually with the mic button.
- Generous spacing and large tap targets (minimum 48px) for use on the move.
- No nested menus — at most one level of navigation from any dashboard home.

### 2.4 Components

- **Mic button:** large circle, black fill, white icon, pulses (via outline, not
  color) while listening.
- **Itinerary card:** plain white card, black border, time + place name in text,
  no icons beyond a simple pin/clock glyph.
- **Reminder banner:** black text on white, top of screen, auto-dismisses.
- **Help button:** always visible, bottom corner, labeled "Help" in plain text.
- **Language indicator:** small text tag showing the current session language,
  tappable to change it.

### 2.5 What to Avoid

- No bright colors, gradients, or themed status colors.
- No carousels, animations, or celebratory confetti/badges.
- No dense dashboards with many small widgets — this is a voice-first tool, the
  screen is a fallback, not the main interaction surface.
