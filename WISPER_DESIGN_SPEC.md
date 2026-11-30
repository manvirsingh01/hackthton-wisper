 # Wisper — Travel Together
## Full design and build spec (design system, every graphic, animations, code)

> Source: `Wisper — Travel Together.pdf` (6 pages, every page is a full screenshot).
> This file describes **everything you need to rebuild the website**: colours, fonts, spacing, every illustration (as ready-to-use SVG), every component, page layouts, the animations and the JavaScript.
>
> The PDF is static, so it cannot show motion. The animations in **§10** are designed to match the style of the illustrations (calm, slow, "road-trip" motion). Anything I *read* from the screenshots is marked as measured; anything I *propose* is marked as proposed.

---

## Table of contents

1. [Product overview and screen map](#1-product-overview-and-screen-map)
2. [Design tokens: colours](#2-design-tokens-colours)
3. [Typography](#3-typography)
4. [Spacing, radius, borders, shadows](#4-spacing-radius-borders-shadows)
5. [Project structure](#5-project-structure)
6. [Global CSS (copy-paste)](#6-global-css-copy-paste)
7. [Shared components](#7-shared-components)
8. [Page 1: Landing page](#8-page-1-landing-page-indexhtml)
9. [Graphics library (all SVGs)](#9-graphics-library-all-svgs)
10. [Animations](#10-animations)
11. [Page 2: Role picker / sign up](#11-page-2-role-picker--sign-up-starthtml)
12. [Page 3: Agency dashboard](#12-page-3-agency-dashboard-agencyhtml)
13. [Page 4: Guide console](#13-page-4-guide-console-guidehtml)
14. [Page 5: Traveller mobile app](#14-page-5-traveller-mobile-app-travellerhtml)
15. [JavaScript (interactions)](#15-javascript-interactions)
16. [Demo data (JSON)](#16-demo-data-json)
17. [Responsive rules](#17-responsive-rules)
18. [Accessibility checklist](#18-accessibility-checklist)
19. [Build checklist](#19-build-checklist)

---

## 1. Product overview and screen map

**Wisper** is a group-travel companion for India. One shared live plan connects three roles:

| Role | Screen | What they do |
|---|---|---|
| Travel agency | **Agency desk** (desktop dashboard) | Plan routes, assign guides and buses, see every group live |
| Guide | **Guide console** (desktop/tablet) | Tap-to-count headcount, hold-to-talk voice notes, see who heard |
| Traveller / tourist | **Traveller app** (mobile) | See next stop, hear the guide, one "lost" button |

**Brand voice:** calm, warm, short sentences, a little humour ("Batch 12 is ahead of schedule. Nice."). Tagline: *"Travel, together."*

### Screen map

```
index.html            Landing page (marketing)
  ├─ start.html       Role picker / sign up (3-step)
  ├─ agency.html      Agency desk dashboard
  ├─ guide.html       Guide console
  └─ traveller.html   Traveller mobile app
```

| PDF page | Screen | Screenshot size | Design viewport |
|---|---|---|---|
| 1 | Landing: hero + How it works | 2880 × 4074 | 1440 px wide @2x |
| 2 | Landing: Three ways in, Voice first, CTA ticket, footer | 2880 × 4074 | 1440 px @2x |
| 3 | Role picker | 4320 × 3000 | 1440 px @3x |
| 4 | Agency dashboard | 2880 × 4074 | 1440 px @2x |
| 5 | Guide console | 4320 × 3720 | 1440 px @3x |
| 6 | Traveller app | 1170 × 2532 | 390 × 844 (iPhone) @3x |

---

## 2. Design tokens: colours

Measured by sampling pixels from the screenshots (small JPEG drift of ±2 is possible).

### 2.1 Core palette

| Token | Hex | Where it's used |
|---|---|---|
| `--forest-900` | `#1F3A33` | Main brand dark: headlines, primary buttons, sidebar, dark sections, player bar |
| `--forest-800` | `#2B4F45` | Cards on dark (sent messages, sidebar note), hover on dark |
| `--forest-600` | `#5E7970` | Unplayed waveform bars, muted text on dark |
| `--charcoal` | `#2A302E` | Hero bottom strip, footer background |
| `--road` | `#414A47` | Road asphalt in illustrations |
| `--cream-50` | `#FFFCF3` | Card surface |
| `--cream-100` | `#F7F1E5` | Page background |
| `--cream-200` | `#EEE6D1` | "Voice first" section background |
| `--sand-200` | `#F1E3C6` | Agency card, tags, agency note |
| `--sand-300` | `#D5C39B` | Road dashes, dotted dividers |
| `--saffron-500` | `#D99A39` | CTA ticket, NEXT UP card, play button, logo tile, progress bar (late) |
| `--saffron-400` | `#E3AA50` | Ticket right stub, lower half of NEXT UP card |
| `--saffron-100` | `#F6E6C4` | "25 min late" / "Filling up" chips |
| `--terracotta-600` | `#B5472F` | Eyebrow labels, links in red, "Call agency" text, "Help" |
| `--terracotta-500` | `#C65D3F` | Bus stripe, progress bar (B12), live dot red, "New" badge |
| `--blush-200` | `#F7E1D4` | Guide card, attention stat card, headcount box, NOW stop card |
| `--blush-300` | `#F1D1C2` | Guide pinned card |
| `--mint-100` | `#D3E7DC` | Traveller card, "On schedule" / "Heard by" chips, icon tiles |
| `--mint-050` | `#F3F8F2` | Map background |
| `--teal-600` | `#2E8074` | Checkboxes, done dots, Kerala route, progress bar (KB) |
| `--sky-top` | `#D0E5DE` | Hero sky gradient top |
| `--sky-bottom` | `#E6E8D2` | Hero sky gradient near the horizon |
| `--lavender-100` | `#E6E3EC` | VG avatar tile, some person avatars |
| `--ink-700` | `#3D4A45` | Body text on light |
| `--ink-500` | `#6B746F` | Secondary text |
| `--line` | `#E4DCC8` | Borders on cream cards |
| `--hand-ink` | `#79362D` | Handwritten annotation colour (hero note) |

### 2.2 Illustration palette

| Token | Hex | Element |
|---|---|---|
| `--ill-sun` | `#EFE6B8` | Sun disc (with a soft glow) |
| `--ill-cloud` | `#F2F0E4` | Clouds |
| `--ill-hill-back` | `#D1A47B` | Far dune / hill |
| `--ill-hill-front` | `#B87653` | Near dune |
| `--ill-fort` | `#E1B88A` | Hilltop fort |
| `--ill-palace` | `#EFC49A` | Hawa Mahal body |
| `--ill-palace-win` | `#B16D4A` | Hawa Mahal arched windows |
| `--ill-temple` | `#DCA775` | Temple spire (shikhara) |
| `--ill-grass` | `#5D8763` | Grass band |
| `--ill-grass-dark` | `#4A7352` | Grass shadow line |
| `--ill-tree` | `#4D7B56` / `#5E9168` | Tree canopy (2 tones) |
| `--ill-trunk` | `#6B4A35` | Tree trunk |
| `--ill-bus-body` | `#F1EADB` | Bus body |
| `--ill-bus-window` | `#BBDCD5` | Bus windows |
| `--ill-bus-stripe` | `#C65D3F` | Bus red band |
| `--ill-bus-band` | `#D99A39` | "WISPER · INDIA" band |
| `--ill-outline` | `#1F3A33` | All illustration outlines (3 px) |
| Luggage | `#D99A39`, `#C65D3F`, `#3F6EA6`, `#5D8763` | Suitcases on the roof |
| Skin tones | `#C98A63`, `#6E3B2A`, `#B9764F`, `#9B5636` | Passenger heads |

### 2.3 Status colours (chips)

| Status | Background | Text |
|---|---|---|
| On schedule / Ready / Heard by | `#D3E7DC` | `#214537` |
| 25 min late / Filling up | `#F6E6C4` | `#7A4E12` |
| Needs guide / Not assigned | `#F7E1D4` | `#B5472F` |
| Upcoming | `#EFE8D6` | `#5C5A4E` |
| New (badge) | `#C65D3F` | `#FFFFFF` |

---

## 3. Typography

The screenshots use three type families. Free Google Fonts that match closely:

| Role | Font (recommended) | Why it matches | Weights |
|---|---|---|---|
| **Display** (headlines, numbers, card titles) | **Bricolage Grotesque** | Very heavy grotesque, tight tracking, ink-trap feel ("Less coordinating.") | 700, 800 |
| **UI / body** | **Instrument Sans** | Clean humanist sans, used for paragraphs, nav, tables | 400, 500, 600 |
| **Handwritten accents** | **Caveat** | "7:40 am, leaving Jaipur —", "3 buses out today", "everyone hears you, even at the back", list letters a./b./c. | 500, 600 |

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Caveat:wght@500;600&family=Instrument+Sans:wght@400;500;600&display=swap" rel="stylesheet">
```

### Type scale (at 1440 px viewport)

| Token | Size / line-height | Weight | Tracking | Example |
|---|---|---|---|---|
| `display-xl` | `clamp(52px, 6.4vw, 92px)` / 0.95 | 800 | -0.045em | "Less coordinating. More discovering." |
| `display-lg` | `clamp(40px, 4vw, 58px)` / 1.0 | 800 | -0.035em | "How a Wisper trip runs, start to finish." |
| `display-md` | 44px / 1.05 | 800 | -0.03em | "Good evening, Saffron Trails.", "Jaipur, the Pink City." |
| `stat` | 40px / 1 | 800 | -0.02em | "3", "56", "17/18" |
| `title` | 22px / 1.2 | 700 | -0.01em | Card titles "The agency desk" |
| `title-sm` | 17px / 1.25 | 700 | -0.005em | Trip names in lists |
| `body-lg` | 17px / 1.55 | 400 | 0 | Hero subtitle |
| `body` | 15px / 1.5 | 400 | 0 | Paragraphs |
| `small` | 13px / 1.4 | 400–500 | 0 | Meta lines "Day 3 of 6 · Amber Fort this morning" |
| `eyebrow` | 12px / 1 | 600 | 0.14em, UPPERCASE | "THE JOURNEY STARTS HERE" |
| `hand` | 22–26px / 1.2 | 500 | 0 | Caveat annotations |

Special detail: the separator between items is always a **middle dot with thin spaces**: `Golden Triangle · Batch 12`. Arrows are text arrows: `→`, `←`.

---

## 4. Spacing, radius, borders, shadows

| Token | Value |
|---|---|
| Container | `max-width: 1200px; padding-inline: 24px` (landing: 120 px side margin at 1440) |
| Section padding | 120 px top/bottom on landing; 32 px gaps in apps |
| Spacing scale | 4, 8, 12, 16, 20, 24, 32, 40, 56, 80, 120 |
| `--r-sm` | 10px (chips inside cards, icon tiles) |
| `--r-md` | 16px (list rows, inputs) |
| `--r-lg` | 22px (cards) |
| `--r-xl` | 28px (big dark panels, mobile cards) |
| `--r-pill` | 999px (buttons, chips) |
| Card border | `1.5px solid var(--forest-900)` on landing cards; `1px solid var(--line)` in apps |
| **Signature shadow** | Hard offset, no blur: `6px 6px 0 0 <tint>` (tint differs per card: sand, mint, blush, forest) |
| Soft shadow (apps) | `0 1px 0 rgba(31,58,51,.04), 0 8px 24px -12px rgba(31,58,51,.15)` |
| Grain | Very subtle paper noise over illustrations (SVG `feTurbulence`, opacity 0.06) |

---

## 5. Project structure

Plain HTML + CSS + vanilla JS, no build step. Easy to port to React/Next later (components are named for that).

```
wisper/
├── index.html
├── start.html
├── agency.html
├── guide.html
├── traveller.html
├── css/
│   ├── tokens.css        # §6.1
│   ├── base.css          # §6.2
│   ├── components.css    # §7
│   ├── landing.css       # §8
│   ├── animations.css    # §10
│   ├── start.css         # §11
│   ├── agency.css        # §12
│   ├── guide.css         # §13
│   └── traveller.css     # §14
├── js/
│   ├── data.js           # §16
│   ├── landing.js        # §15.1
│   ├── start.js          # §15.2
│   ├── agency.js         # §15.3
│   ├── guide.js          # §15.4
│   └── traveller.js      # §15.5
└── assets/
    ├── logo.svg
    ├── hero-scene.svg     # (or inline, recommended for animation)
    └── icons/             # Lucide icons (MIT) or inline SVG from §9.9
```

Icons: use **Lucide** (`https://unpkg.com/lucide@latest`) at 1.75 stroke width. Names used: `layout-grid`, `route`, `users`, `map-pin`, `calendar`, `message-square`, `settings`, `search`, `plus`, `mic`, `play`, `pause`, `check`, `building-2` (agency), `briefcase` (tourist), `home`, `circle-alert`, `arrow-right`, `arrow-left`.

---

## 6. Global CSS (copy-paste)

### 6.1 `tokens.css`

```css
:root {
  /* brand */
  --forest-900: #1F3A33;
  --forest-800: #2B4F45;
  --forest-600: #5E7970;
  --charcoal:   #2A302E;
  --road:       #414A47;

  /* neutrals */
  --cream-50:  #FFFCF3;
  --cream-100: #F7F1E5;
  --cream-200: #EEE6D1;
  --line:      #E4DCC8;
  --ink-700:   #3D4A45;
  --ink-500:   #6B746F;

  /* accents */
  --saffron-500: #D99A39;
  --saffron-400: #E3AA50;
  --saffron-100: #F6E6C4;
  --sand-200:    #F1E3C6;
  --sand-300:    #D5C39B;
  --terracotta-600: #B5472F;
  --terracotta-500: #C65D3F;
  --blush-200: #F7E1D4;
  --blush-300: #F1D1C2;
  --mint-100:  #D3E7DC;
  --mint-050:  #F3F8F2;
  --teal-600:  #2E8074;
  --lavender-100: #E6E3EC;
  --hand-ink: #79362D;

  /* sky */
  --sky-top: #D0E5DE;
  --sky-bottom: #E6E8D2;

  /* type */
  --font-display: "Bricolage Grotesque", "Arial Black", system-ui, sans-serif;
  --font-ui: "Instrument Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-hand: "Caveat", "Segoe Print", cursive;

  /* shape */
  --r-sm: 10px; --r-md: 16px; --r-lg: 22px; --r-xl: 28px; --r-pill: 999px;
  --shadow-soft: 0 1px 0 rgba(31,58,51,.04), 0 8px 24px -12px rgba(31,58,51,.15);

  /* motion */
  --ease-out: cubic-bezier(.22,1,.36,1);
  --ease-spring: cubic-bezier(.34,1.56,.64,1);
  --dur-fast: 160ms; --dur: 280ms; --dur-slow: 600ms;
}
```

### 6.2 `base.css`

```css
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-ui);
  font-size: 15px;
  line-height: 1.5;
  color: var(--ink-700);
  background: var(--cream-100);
  -webkit-font-smoothing: antialiased;
}
img, svg { display: block; max-width: 100%; }
a { color: inherit; }
button { font: inherit; cursor: pointer; }

h1, h2, h3, .display {
  font-family: var(--font-display);
  color: var(--forest-900);
  font-weight: 800;
  margin: 0;
}
.display-xl { font-size: clamp(52px, 6.4vw, 92px); line-height: .95; letter-spacing: -.045em; }
.display-lg { font-size: clamp(40px, 4vw, 58px);  line-height: 1;   letter-spacing: -.035em; }
.display-md { font-size: clamp(32px, 3vw, 44px);  line-height: 1.05; letter-spacing: -.03em; }
.title      { font-size: 22px; line-height: 1.2; letter-spacing: -.01em; font-weight: 700; }

.eyebrow {
  font-family: var(--font-ui);
  font-size: 12px; font-weight: 600;
  letter-spacing: .14em; text-transform: uppercase;
  color: var(--terracotta-600);
}
.eyebrow--on-dark { color: var(--saffron-500); }
.hand { font-family: var(--font-hand); font-weight: 500; color: var(--hand-ink); }
.muted { color: var(--ink-500); }
.container { width: min(1200px, 100% - 48px); margin-inline: auto; }
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; }

:focus-visible { outline: 3px solid var(--saffron-500); outline-offset: 3px; border-radius: 6px; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
```

---

## 7. Shared components

### 7.1 Logo

A dark rounded tile with a small waveform (4 bars), then the word **wisper** in Bricolage 800, lowercase. On the agency sidebar the tile is saffron with dark bars; on the landing nav it's dark with cream bars.

```html
<a class="logo" href="index.html" aria-label="Wisper home">
  <svg class="logo__mark" viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" rx="9" fill="currentColor"/>
    <g fill="var(--logo-bars, #F7F1E5)">
      <rect x="9"  y="12" width="2.6" height="8"  rx="1.3"/>
      <rect x="13" y="8"  width="2.6" height="16" rx="1.3"/>
      <rect x="17" y="10" width="2.6" height="12" rx="1.3"/>
      <rect x="21" y="13" width="2.6" height="6"  rx="1.3"/>
    </g>
  </svg>
  <span class="logo__word">wisper</span>
</a>
```

```css
.logo { display:inline-flex; align-items:center; gap:8px; text-decoration:none; color:var(--forest-900); }
.logo__mark { width: 28px; height: 28px; }
.logo__word { font-family: var(--font-display); font-weight: 800; font-size: 24px; letter-spacing: -.04em; }
.logo--saffron .logo__mark { color: var(--saffron-500); --logo-bars: var(--forest-900); }
.logo--on-dark { color: var(--cream-100); }
```

### 7.2 Buttons

| Variant | Look |
|---|---|
| `.btn--primary` | Forest fill, cream text, pill, 48 px tall (landing), arrow `→` |
| `.btn--ghost` | Transparent, 1.5 px forest border, forest text |
| `.btn--blush` | Blush fill, terracotta border + text ("Call agency") |
| `.btn--disabled` | Sage `#7E9A8C` fill, cream text at 85% ("Continue as you →" before a role is chosen) |
| `.btn--sm` | 36 px tall ("+ New trip", "Assign a guide") |

```css
.btn {
  --h: 48px;
  display:inline-flex; align-items:center; justify-content:center; gap:10px;
  height: var(--h); padding: 0 22px;
  border-radius: var(--r-pill);
  font-weight: 600; font-size: 15px; text-decoration: none;
  border: 1.5px solid var(--forest-900);
  transition: transform var(--dur-fast) var(--ease-out), background var(--dur) , box-shadow var(--dur);
}
.btn--primary { background: var(--forest-900); color: var(--cream-100); }
.btn--primary:hover { transform: translateY(-2px); box-shadow: 0 4px 0 0 var(--saffron-500); }
.btn--ghost   { background: transparent; color: var(--forest-900); }
.btn--ghost:hover { background: rgba(31,58,51,.06); }
.btn--blush   { background: var(--blush-200); color: var(--terracotta-600); border-color: var(--terracotta-600); }
.btn--sm { --h: 36px; padding: 0 16px; font-size: 14px; }
.btn[disabled] { background:#7E9A8C; border-color:#7E9A8C; color: rgba(247,241,229,.85); cursor:not-allowed; transform:none; box-shadow:none; }
.btn .arrow { transition: transform var(--dur) var(--ease-out); }
.btn:hover .arrow { transform: translateX(4px); }
```

### 7.3 Chips / status pills

```css
.chip { display:inline-flex; align-items:center; height:26px; padding:0 12px; border-radius:var(--r-pill); font-size:12.5px; font-weight:600; white-space:nowrap; }
.chip--ok      { background: var(--mint-100);    color: #214537; }
.chip--late    { background: var(--saffron-100); color: #7A4E12; }
.chip--alert   { background: var(--blush-200);   color: var(--terracotta-600); }
.chip--neutral { background: #EFE8D6;            color: #5C5A4E; }
.chip--new     { background: var(--terracotta-500); color: #fff; }
.chip--sand    { background: var(--sand-200); color: var(--forest-900); }
```

### 7.4 Avatars (initials)

Circle, 40 px (list) / 44 px (header), initials in Instrument Sans 600 13 px, forest text. Backgrounds rotate through: `#C98A63` (terracotta skin, AR), `#E8C79A` (sand), `#CFE3D8` (mint), `#EBB9A3` (blush), `#D9D2EA` (lavender), `#DCCB9B` (khaki).

```css
.avatar { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; font-weight:600; font-size:13px; color:var(--forest-900); flex:none; }
```

```js
const AVATAR_BG = ['#C98A63','#E8C79A','#CFE3D8','#EBB9A3','#D9D2EA','#DCCB9B'];
const initials = n => n.split(' ').map(p => p[0]).join('').slice(0,2).toUpperCase();
const avatarBg = n => AVATAR_BG[[...n].reduce((a,c)=>a+c.charCodeAt(0),0) % AVATAR_BG.length];
```

### 7.5 Card

```css
.card { background: var(--cream-50); border: 1px solid var(--line); border-radius: var(--r-lg); padding: 24px; box-shadow: var(--shadow-soft); }
.card--dark { background: var(--forest-900); color: var(--cream-100); border-color: transparent; }
.card--dark h2, .card--dark h3 { color: var(--cream-100); }
```

### 7.6 Voice note player (used on landing, guide, traveller)

Dark forest pill: saffron round play button → waveform of ~40 bars (played = saffron, rest = `--forest-600`) → duration in cream.

```html
<div class="voice-player" data-duration="14">
  <button class="voice-player__play" aria-label="Play voice note">
    <svg viewBox="0 0 24 24" width="16" height="16"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>
  </button>
  <div class="voice-player__wave" aria-hidden="true"></div>
  <span class="voice-player__time">0:14</span>
</div>
```

```css
.voice-player { display:flex; align-items:center; gap:14px; background:var(--forest-900); border-radius:16px; padding:10px 18px 10px 10px; color:var(--cream-100); }
.voice-player__play { width:44px; height:44px; border-radius:50%; border:0; background:var(--saffron-500); color:var(--forest-900); display:grid; place-items:center; flex:none; transition: transform var(--dur-fast) var(--ease-spring); }
.voice-player__play:active { transform: scale(.92); }
.voice-player__wave { flex:1; display:flex; align-items:center; gap:3px; height:32px; }
.voice-player__wave i { flex:1; max-width:4px; border-radius:2px; background:var(--forest-600); transition: background 120ms; }
.voice-player__wave i.is-played { background: var(--saffron-500); }
.voice-player.is-playing .voice-player__wave i.is-played:last-of-type { animation: barPulse .5s ease-in-out infinite alternate; }
.voice-player__time { font-size:13px; font-variant-numeric: tabular-nums; opacity:.9; }
```

Waveform heights (deterministic, so it looks the same every load): see `buildWave()` in §15.

### 7.7 Section heading block

Eyebrow (terracotta, uppercase) → big display heading → optional paragraph to the right on desktop.

---

## 8. Page 1: Landing page (`index.html`)

Total height ≈ 4100 px at 1440 wide. Sections in order:

| # | Section | Background | Height (approx @1440) |
|---|---|---|---|
| 8.1 | Nav (overlays hero) | transparent | 88 |
| 8.2 | Hero + illustrated scene | sky gradient | 930 |
| 8.3 | Hero strip | `--charcoal` | 50 |
| 8.4 | How it works | `--cream-100` | 740 |
| 8.5 | Three ways in | `--forest-900` | 720 |
| 8.6 | Voice first | `--cream-200` | 620 |
| 8.7 | CTA ticket | `--cream-100` | 470 |
| 8.8 | Footer | `--charcoal` | 220 |

### 8.1 Nav

- Left: logo (dark tile + "wisper").
- Centre: `How it works` · `Agencies & guides` · `Voice notes` (14 px, 500, forest, gap 28 px).
- Right: `Sign in` (text link) + `Get started` (primary pill, 40 px tall).
- Height 88 px, `position:absolute` over the hero. On scroll past 80 px → becomes `position:fixed`, background `rgba(247,241,229,.85)` + `backdrop-filter: blur(10px)` + bottom 1 px line (proposed).

```html
<header class="nav" id="nav">
  <div class="container nav__inner">
    <!-- logo §7.1 -->
    <nav class="nav__links" aria-label="Main">
      <a href="#how">How it works</a>
      <a href="#roles">Agencies &amp; guides</a>
      <a href="#voice">Voice notes</a>
    </nav>
    <div class="nav__actions">
      <a href="start.html?mode=signin" class="nav__signin">Sign in</a>
      <a href="start.html" class="btn btn--primary btn--sm">Get started</a>
    </div>
  </div>
</header>
```

```css
.nav { position:absolute; inset:0 0 auto; z-index:20; transition: background var(--dur), box-shadow var(--dur); }
.nav.is-stuck { position:fixed; background:rgba(247,241,229,.85); backdrop-filter:blur(10px); box-shadow:0 1px 0 var(--line); }
.nav__inner { height:88px; display:flex; align-items:center; justify-content:space-between; }
.nav__links { display:flex; gap:28px; }
.nav__links a, .nav__signin { font-size:14px; font-weight:500; color:var(--forest-900); text-decoration:none; }
.nav__links a:hover { text-decoration: underline; text-underline-offset: 4px; }
.nav__actions { display:flex; align-items:center; gap:20px; }
```

### 8.2 Hero

**Layout (measured):**
- Eyebrow `THE JOURNEY STARTS HERE` at y ≈ 145.
- H1 two lines: **"Less coordinating."** / **"More discovering."** at y ≈ 175–345, left aligned, max-width ~720 px.
- Subtitle: "One calm companion for every stop, every voice, and everyone in your group." (17 px, max-width 440 px).
- Buttons: `Start your journey →` (primary) + `See how it works` (ghost), gap 12 px, y ≈ 480.
- **Handwritten note** (Caveat 26 px, `--hand-ink`, rotated −6°) at right, x ≈ 1090, y ≈ 300: *"7:40 am, leaving Jaipur — / 18 of 18 on board."* with a hand-drawn curved arrow pointing down-left at the sun.
- The illustrated scene fills the full width from y ≈ 470 to 900 (sits behind the buttons; text sits above it via z-index).

```html
<section class="hero">
  <div class="container hero__copy">
    <p class="eyebrow">The journey starts here</p>
    <h1 class="display-xl">Less coordinating.<br>More discovering.</h1>
    <p class="hero__sub">One calm companion for every stop, every voice, and everyone in your group.</p>
    <div class="hero__ctas">
      <a href="start.html" class="btn btn--primary">Start your journey <span class="arrow">→</span></a>
      <a href="#how" class="btn btn--ghost">See how it works</a>
    </div>
  </div>

  <p class="hero__note hand" aria-hidden="true">
    7:40 am, leaving Jaipur —<br><span>18 of 18 on board.</span>
    <svg class="hero__note-arrow" viewBox="0 0 60 70"><path d="M40 2 C 52 20, 46 44, 12 60" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 60 L 24 60 M12 60 L 18 49" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>
  </p>

  <div class="hero__scene">
    <!-- inline SVG from §9.1 -->
  </div>
</section>

<div class="hero-strip">
  <div class="container hero-strip__inner">
    <span>A better way to explore India</span>
    <span>Voice · Care · Connection</span>
  </div>
</div>
```

```css
.hero {
  position: relative; overflow: hidden;
  min-height: 930px;
  background: linear-gradient(180deg, var(--sky-top) 0%, #DCE7D8 45%, var(--sky-bottom) 70%);
}
.hero__copy { position: relative; z-index: 3; padding-top: 140px; }
.hero__copy .eyebrow { margin: 0 0 18px; }
.hero__sub { font-size: 17px; line-height: 1.55; max-width: 440px; margin: 24px 0 28px; color: var(--ink-700); }
.hero__ctas { display:flex; gap:12px; flex-wrap:wrap; }
.hero__note {
  position:absolute; z-index:3; right: 9%; top: 300px; margin:0;
  font-size: 26px; line-height: 1.15; transform: rotate(-6deg);
}
.hero__note span { padding-left: 28px; }
.hero__note-arrow { width: 44px; height: 52px; color: var(--hand-ink); margin: 4px 0 0 80px; }
.hero__scene { position:absolute; inset:auto 0 0 0; height: 520px; z-index: 1; }
.hero__scene svg { width:100%; height:100%; }

.hero-strip { background: var(--charcoal); color: #E9E2CF; }
.hero-strip__inner { height: 50px; display:flex; align-items:center; justify-content:space-between;
  font-size: 12px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; }
```

### 8.4 How it works (`#how`)

- Left: H2 display-lg "How a Wisper trip runs, start to finish." (2 lines).
- Right (aligned to the bottom of the H2): "Three people, one plan. Everybody sees the same day, nobody chases anybody." (15 px, max 360 px).
- 3 cards in a row, gap 28 px, each:
  - Cream `--cream-50` background, `1.5px` forest border, radius 22 px.
  - **Hard offset shadow** 6 px 6 px in a tint: card 1 `--sand-200`(#EAD9B0), card 2 `--mint-100`, card 3 `--blush-300`.
  - Centred **icon tile** 200 × 88 px, radius 12, tinted background (same tint) with an illustration (§9.4).
  - Number `01` (terracotta 13 px 700) → title (Bricolage 22 px) → paragraph (14.5 px).

| # | Title | Text | Icon tile |
|---|---|---|---|
| 01 | The agency sets the route | Build the itinerary once — stops, timings, hotels, who sits in which bus. Every guide and traveller gets the same live plan. | Dotted red route with 3 saffron stops and a flag (§9.4a) |
| 02 | The guide speaks, everyone hears | Short voice notes land on every phone in the group, so nobody misses the pickup time shouted across a busy fort gate. | Dark circle with waveform + teal sound arcs + terracotta dots (§9.4b) |
| 03 | Travellers just travel | Next stop, meeting point and the way back to the bus are one glance away. No forwarded PDFs, no 300-message group chat. | Phone with a checklist, between a green and a saffron hill arc (§9.4c) |

```html
<section class="how" id="how">
  <div class="container">
    <div class="how__head">
      <h2 class="display-lg">How a Wisper trip runs,<br>start to finish.</h2>
      <p>Three people, one plan. Everybody sees the same day, nobody chases anybody.</p>
    </div>
    <ol class="how__grid">
      <li class="step-card" style="--tint:#EAD9B0" data-reveal>
        <div class="step-card__art"><!-- §9.4a --></div>
        <span class="step-card__num">01</span>
        <h3 class="title">The agency sets the route</h3>
        <p>Build the itinerary once — stops, timings, hotels, who sits in which bus. Every guide and traveller gets the same live plan.</p>
      </li>
      <!-- 02 (--tint: var(--mint-100)), 03 (--tint: var(--blush-300)) -->
    </ol>
  </div>
</section>
```

```css
.how { padding: 120px 0 110px; }
.how__head { display:flex; justify-content:space-between; align-items:flex-end; gap:40px; margin-bottom: 56px; }
.how__head p { max-width: 360px; margin:0; font-size:15px; }
.how__grid { list-style:none; padding:0; margin:0; display:grid; grid-template-columns:repeat(3,1fr); gap:28px; }
.step-card {
  background: var(--cream-50); border:1.5px solid var(--forest-900); border-radius: var(--r-lg);
  padding: 28px 28px 32px; box-shadow: 6px 6px 0 0 var(--tint);
  transition: transform var(--dur) var(--ease-out), box-shadow var(--dur) var(--ease-out);
}
.step-card:hover { transform: translate(-3px,-3px); box-shadow: 9px 9px 0 0 var(--tint); }
.step-card__art { width: 200px; height: 88px; margin: 0 auto 28px; border-radius: 12px; background: var(--tint); display:grid; place-items:center; overflow:hidden; }
.step-card__num { display:block; color: var(--terracotta-600); font-weight:700; font-size:13px; margin-bottom:6px; }
.step-card h3 { margin-bottom: 10px; }
.step-card p { margin:0; font-size:14.5px; color: var(--ink-700); }
```

Below the cards there's a **dark forest band** (80 px tall, full width) that starts the next section. In the PDF page 1 ends with it.

### 8.5 Three ways in (`#roles`)

- Background `--forest-900`, padding 0 0 120 px (the band above is part of it).
- Eyebrow `THREE WAYS IN` in **saffron**.
- H2 in **cream**: "Built for every seat on the bus." (2 lines).
- 3 **pinned notes**: each is slightly rotated like paper pinned to a board, with a **pin** (16 px dark circle with a 3 px coloured ring) at the top centre.

| Card | Rotation | Background | Eyebrow | Title | Bullets | Link |
|---|---|---|---|---|---|---|
| Agency | −1.5° | `--sand-200` | FOR TRAVEL AGENCIES | The agency desk | Every group on the road, on one screen · Assign guides and buses in a couple of taps · Know who's late before the hotel calls | Open the agency desk → |
| Guide | +1.2°, pushed down 12 px | `--blush-300` | FOR GUIDES | The guide console | Tap-to-count headcount at every stop · Hold to talk to the whole group · See who has heard the last update | Open the guide console → |
| Traveller | −0.6° | `--mint-100` | FOR TRAVELLERS | The traveller app | Today's plan, always up to date · Your guide's voice, even in a crowd · One button if you're lost | Open the traveller app → |

Details: a **dotted divider** (`2px dotted #C9B98F`) above the link; link is underlined, 14 px 600, forest.

```html
<section class="roles" id="roles">
  <div class="container">
    <p class="eyebrow eyebrow--on-dark">Three ways in</p>
    <h2 class="display-lg roles__title">Built for every seat on the<br>bus.</h2>
    <div class="roles__grid">
      <article class="pin-card" style="--bg:var(--sand-200); --rot:-1.5deg">
        <span class="pin" aria-hidden="true"></span>
        <p class="eyebrow">For travel agencies</p>
        <h3 class="title">The agency desk</h3>
        <ul>
          <li>Every group on the road, on one screen</li>
          <li>Assign guides and buses in a couple of taps</li>
          <li>Know who's late before the hotel calls</li>
        </ul>
        <a href="agency.html">Open the agency desk →</a>
      </article>
      <!-- guide: --bg:var(--blush-300); --rot:1.2deg; --y:12px -->
      <!-- traveller: --bg:var(--mint-100); --rot:-.6deg -->
    </div>
  </div>
</section>
```

```css
.roles { background: var(--forest-900); padding: 80px 0 120px; }
.roles__title { color: var(--cream-100); margin: 10px 0 56px; }
.roles__grid { display:grid; grid-template-columns:repeat(3,1fr); gap:28px; align-items:start; }
.pin-card {
  position:relative; background:var(--bg); border-radius:14px; padding:36px 28px 28px;
  transform: translateY(var(--y,0)) rotate(var(--rot));
  transform-origin: 50% 0;
  box-shadow: 0 18px 30px -18px rgba(0,0,0,.45);
  transition: transform var(--dur-slow) var(--ease-spring);
}
.pin-card:hover { transform: translateY(calc(var(--y,0) - 6px)) rotate(0deg); }
.pin { position:absolute; top:12px; left:50%; width:16px; height:16px; margin-left:-8px; border-radius:50%;
  background: var(--forest-900); box-shadow: 0 0 0 3px rgba(255,255,255,.55), 0 2px 2px rgba(0,0,0,.25); }
.pin-card .eyebrow { font-size: 11px; margin:0 0 8px; }
.pin-card ul { margin: 16px 0 20px; padding-left: 18px; font-size: 14px; line-height: 1.9; color: var(--forest-900); }
.pin-card a { display:block; padding-top:16px; border-top: 2px dotted #C9B98F; font-weight:600; font-size:14px; color:var(--forest-900); text-underline-offset: 3px; }
```

### 8.6 Voice first (`#voice`)

- Background `--cream-200`, two columns (5/7 split, gap 80 px), vertically centred.
- **Left: voice note card**
  - Cream card, 1.5 px forest border, radius 20, **hard shadow 10 px 10 px 0 `--forest-900`**.
  - Header: avatar `AR` (terracotta `#C98A63`) · **Arjun Rathore** (16 px 700) / "Guide · Golden Triangle, Batch 12" (12.5 px muted) · time `10:02` right.
  - Voice player (§7.6), duration `0:14`, ~8 played bars saffron.
  - Quote: “Bus leaves from Gate 2 at 10:15, not the main entrance. Look for the yellow flag.”
  - Chips: `Heard by 17 of 18` (mint), `Auto-transcribed` (sand).
- **Right:**
  - Eyebrow `VOICE FIRST`.
  - H2 "Say it once. / Everyone hears it."
  - Paragraph: "Guides talk the way they always have. Wisper carries it to every phone in the group, writes it down, and tells the guide who's still to listen."
  - List with **handwritten letters** in terracotta (Caveat): **a.** Hold to talk — no typing on a moving bus · **b.** Read receipts, so you only repeat yourself to the two who missed it · **c.** Transcripts for anyone with headphones off.

```css
.voice { background: var(--cream-200); padding: 120px 0; }
.voice__grid { display:grid; grid-template-columns: 5fr 6fr; gap: 80px; align-items:center; }
.voice-card { background:var(--cream-50); border:1.5px solid var(--forest-900); border-radius:20px; padding:20px; box-shadow:10px 10px 0 0 var(--forest-900); max-width: 500px; }
.voice-card__head { display:flex; align-items:center; gap:12px; margin-bottom:16px; }
.voice-card__time { margin-left:auto; font-size:12px; color:var(--ink-500); }
.voice-card blockquote { margin:16px 0 14px; font-size:14.5px; color: var(--forest-900); }
.voice-card__chips { display:flex; gap:8px; }
.abc { list-style:none; padding:0; margin:28px 0 0; display:grid; gap:14px; }
.abc li { display:flex; gap:12px; align-items:baseline; font-size:14.5px; }
.abc li::before { content: attr(data-l) "."; font-family:var(--font-hand); color:var(--terracotta-600); font-size:20px; font-weight:600; width: 14px; }
```

### 8.7 CTA ticket

A **ticket/admission stub** centred, 1040 × 240 px, border 1.5 px forest, radius 22.

- Left part (≈ 66%): `--saffron-500`. Eyebrow `ADMIT ONE GROUP` (forest, 11 px), H2 "Your group, all in sync." (display 52 px), text "Set up your agency, invite your guides, and send the trip code to your travellers."
- **Perforation**: vertical dashed line `2px dashed var(--forest-900)` with dash 6/6, plus two semicircle **notches** cut at top and bottom (cream circles 24 px overlapping the border).
- Right stub (≈ 34%): `--saffron-400`, centred button `Start your journey →` (primary, 260 px wide) and underlined link `I have a trip code`.

```html
<section class="cta">
  <div class="ticket" data-reveal>
    <div class="ticket__main">
      <p class="eyebrow" style="color:var(--forest-900)">Admit one group</p>
      <h2 class="display-lg">Your group, all in sync.</h2>
      <p>Set up your agency, invite your guides, and send the trip code to your travellers.</p>
    </div>
    <div class="ticket__stub">
      <a href="start.html" class="btn btn--primary">Start your journey <span class="arrow">→</span></a>
      <a href="traveller.html?join=1" class="ticket__code">I have a trip code</a>
    </div>
  </div>
</section>
```

```css
.cta { padding: 110px 0 110px; }
.ticket { width:min(1040px, 100% - 48px); margin-inline:auto; display:grid; grid-template-columns: 2fr 1fr;
  border:1.5px solid var(--forest-900); border-radius: var(--r-lg); overflow:hidden; position:relative; }
.ticket__main { background: var(--saffron-500); padding: 44px 48px; }
.ticket__main p:last-child { max-width: 400px; margin: 14px 0 0; color: var(--forest-900); }
.ticket__stub { background: var(--saffron-400); display:flex; flex-direction:column; align-items:center; justify-content:center; gap:14px;
  border-left: 2px dashed var(--forest-900); position:relative; }
.ticket__stub::before, .ticket__stub::after { /* notches */
  content:""; position:absolute; left:-13px; width:24px; height:24px; border-radius:50%;
  background: var(--cream-100); border:1.5px solid var(--forest-900); }
.ticket__stub::before { top:-13px; }
.ticket__stub::after  { bottom:-13px; }
.ticket__stub .btn { width: 240px; }
.ticket__code { font-size: 13.5px; font-weight:600; color: var(--forest-900); text-underline-offset: 3px; }
```

### 8.8 Footer

`--charcoal` background, padding 56 px 0 32 px.
- Left: "wisper" (cream, Bricolage 26 px) + "Made for the long drive between Jaipur and Jaisalmer." (14 px, `#C9C4B6`, max 260 px).
- Right: underlined links `How it works · Agencies · Guides · Travellers · Sign in` (13 px, cream, gap 20 px).
- Bottom: "© 2026 Wisper. Travel, together." (12 px, `#8E918C`).

---

## 9. Graphics library (all SVGs)

All illustrations share: **flat shapes, 3 px forest outlines only on the bus and phone, no outlines on landscape**, warm desert palette, subtle grain.

### 9.1 Hero scene (full SVG, layered for animation)

`viewBox="0 0 1440 520"`, `preserveAspectRatio="xMidYMax slice"`. Layers from back to front, each in its own `<g>` with an id so it can be animated:

| Layer id | Contents | y range (in viewBox) |
|---|---|---|
| `#sun` | Glow circle r 95 (opacity .35) + disc r 70 | cx 1170, cy 170 |
| `#clouds` | 2 clouds (left of centre near y 140, centre-right near y 230) | |
| `#birds` | 3 small "v" chevrons near the subtitle | |
| `#fort` | Hilltop fort with crenellations + dome with 2 arched windows | x 930–1140, y 190–260 |
| `#hill-back` | Wavy dune path `#D1A47B` | from y 180 to 400 |
| `#hill-front` | Wavy dune path `#B87653` | from y 260 to 400 |
| `#palace` | Hawa Mahal: stepped tower, rows of small arched windows `#B16D4A` | x 100–350 |
| `#temple` | Shikhara spire with red dot + orange flag | x 380–460 |
| `#grass` | Band `#5D8763` + darker line | y 380–420 |
| `#trees` | 3 round trees | x 600, 1260, 1380 |
| `#road` | Asphalt `#414A47` y 425–505 with dashes `#D5C39B` (120×8) every 210 px, cream edge lines | |
| `#bus` | Bus (see §9.2), drives in from the left; parked so its front is at x ≈ 300 | |

```html
<svg class="scene" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" role="img" aria-label="A Wisper bus driving past Rajasthan forts and dunes">
  <defs>
    <radialGradient id="sunGlow">
      <stop offset="0" stop-color="#F3EBC0" stop-opacity=".9"/>
      <stop offset="1" stop-color="#F3EBC0" stop-opacity="0"/>
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0"/>
      <feComposite in2="SourceGraphic" operator="in"/>
    </filter>
    <pattern id="palaceWin" width="22" height="26" patternUnits="userSpaceOnUse">
      <path d="M5 24 V12 a6 6 0 0 1 12 0 V24 Z" fill="#B16D4A"/>
    </pattern>
  </defs>

  <!-- SUN -->
  <g id="sun">
    <circle class="sun-glow" cx="1170" cy="170" r="120" fill="url(#sunGlow)"/>
    <circle cx="1170" cy="170" r="70" fill="#EFE6B8"/>
  </g>

  <!-- CLOUDS -->
  <g id="clouds" fill="#F2F0E4">
    <g class="cloud cloud--1"><ellipse cx="610" cy="130" rx="42" ry="13"/><circle cx="598" cy="120" r="16"/><circle cx="622" cy="116" r="20"/></g>
    <g class="cloud cloud--2"><ellipse cx="880" cy="232" rx="38" ry="11"/><circle cx="868" cy="224" r="13"/><circle cx="888" cy="220" r="17"/></g>
  </g>

  <!-- BIRDS -->
  <g id="birds" fill="none" stroke="#1F3A33" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path class="bird bird--1" d="M520 52 l7 6 l7 -6"/>
    <path class="bird bird--2" d="M545 76 l6 5 l6 -5"/>
    <path class="bird bird--3" d="M508 92 l6 5 l6 -5"/>
  </g>

  <!-- FORT -->
  <g id="fort" fill="#E1B88A">
    <path d="M935 210 h12 v-10 h12 v10 h14 v-10 h12 v10 h14 v-10 h12 v10 h14 v-10 h12 v10 h14 v-10 h12 v10 h14 v-10 h12 v10 h12 v60 h-200z"/>
    <rect x="1000" y="170" width="58" height="42"/>
    <path d="M1000 172 a29 29 0 0 1 58 0z"/>
    <rect x="1010" y="150" width="6" height="6" rx="3"/>
    <g fill="#B87653"><rect x="1016" y="182" width="9" height="16" rx="4.5"/><rect x="1033" y="182" width="9" height="16" rx="4.5"/></g>
  </g>

  <!-- HILLS -->
  <path id="hill-back"  fill="#D1A47B" d="M0 300 C 180 250 300 200 480 230 S 760 290 900 250 S 1200 230 1440 175 V 420 H0Z"/>
  <path id="hill-front" fill="#B87653" d="M0 360 C 200 330 380 290 560 300 S 860 350 1060 320 S 1300 280 1440 300 V 420 H0Z"/>

  <!-- PALACE (Hawa Mahal) -->
  <g id="palace">
    <rect x="110" y="190" width="240" height="220" fill="#EFC49A"/>
    <rect x="140" y="130" width="160" height="70" fill="#EFC49A"/>
    <rect x="175" y="95"  width="90"  height="40" fill="#EFC49A"/>
    <g fill="#EFC49A"><circle cx="150" cy="190" r="12"/><circle cx="300" cy="190" r="12"/><circle cx="185" cy="132" r="10"/><circle cx="255" cy="132" r="10"/></g>
    <rect x="112" y="205" width="236" height="200" fill="url(#palaceWin)"/>
    <rect x="145" y="148" width="150" height="40" fill="url(#palaceWin)"/>
  </g>

  <!-- TEMPLE -->
  <g id="temple">
    <path d="M380 410 V 240 C 380 190 405 160 420 130 C 435 160 460 190 460 240 V 410Z" fill="#DCA775"/>
    <path d="M398 410 V 250 C 398 215 410 195 420 175 C 430 195 442 215 442 250 V 410Z" fill="#E3B385"/>
    <circle cx="420" cy="122" r="6" fill="#C65D3F"/>
    <line x1="420" y1="122" x2="420" y2="88" stroke="#1F3A33" stroke-width="2"/>
    <path class="flag" d="M421 88 h22 l-7 7 l7 7 h-22z" fill="#E07B39"/>
  </g>

  <!-- GRASS -->
  <rect id="grass" x="0" y="385" width="1440" height="40" fill="#5D8763"/>
  <path d="M0 412 C 300 405 600 418 900 408 S 1300 404 1440 410 V 425 H0Z" fill="#4A7352"/>

  <!-- TREES -->
  <defs>
    <g id="tree">
      <rect x="-4" y="40" width="8" height="48" fill="#6B4A35"/>
      <circle cx="0" cy="22" r="26" fill="#5E9168"/><circle cx="-20" cy="38" r="18" fill="#4D7B56"/><circle cx="20" cy="38" r="18" fill="#4D7B56"/>
      <path d="M-8 6 a14 14 0 0 1 14 -4" stroke="#8DB894" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
  </defs>
  <g id="trees">
    <use href="#tree" class="tree" transform="translate(600 300)"/>
    <use href="#tree" class="tree" transform="translate(1258 300)"/>
    <use href="#tree" class="tree" transform="translate(1385 290)"/>
  </g>

  <!-- ROAD -->
  <g id="road">
    <rect x="0" y="425" width="1440" height="85" fill="#414A47"/>
    <rect x="0" y="425" width="1440" height="4" fill="#E6D9B8"/>
    <rect x="0" y="504" width="1440" height="3" fill="#8C8A78"/>
    <g class="road-dashes" fill="#D5C39B">
      <!-- 9 dashes, x = -90, 120, 330 ... step 210 (one extra so the loop is seamless) -->
      <rect x="-90" y="463" width="118" height="7"/><rect x="120" y="463" width="118" height="7"/>
      <rect x="330" y="463" width="118" height="7"/><rect x="540" y="463" width="118" height="7"/>
      <rect x="750" y="463" width="118" height="7"/><rect x="960" y="463" width="118" height="7"/>
      <rect x="1170" y="463" width="118" height="7"/><rect x="1380" y="463" width="118" height="7"/>
      <rect x="1590" y="463" width="118" height="7"/>
    </g>
  </g>

  <!-- BUS (see 9.2) -->
  <g id="bus" transform="translate(-120 250)"> … </g>

  <!-- grain over everything -->
  <rect width="1440" height="520" filter="url(#grain)" pointer-events="none"/>
</svg>
```

> Tip: in the PDF the bus is **cropped by the left edge** (only "…SPER · INDIA" is visible). That's the "arrived and parked" frame of a drive-in animation, so final position = partly off-screen.

### 9.2 The Wisper bus

Local coordinates: bus is 420 × 230. Origin top-left of the roof rack.

```html
<g id="bus">
  <!-- shadow -->
  <ellipse cx="200" cy="232" rx="210" ry="8" fill="#000" opacity=".18"/>
  <g class="bus-body">
    <!-- roof rack + luggage -->
    <g class="luggage">
      <rect x="20"  y="8"  width="34" height="26" rx="4" fill="#D99A39" stroke="#1F3A33" stroke-width="3"/>
      <rect x="66"  y="14" width="42" height="20" rx="4" fill="#C65D3F" stroke="#1F3A33" stroke-width="3"/>
      <rect x="120" y="2"  width="54" height="32" rx="5" fill="#3F6EA6" stroke="#1F3A33" stroke-width="3"/>
      <path d="M134 2 v-6 h26 v6" fill="none" stroke="#1F3A33" stroke-width="3"/>
      <rect x="186" y="14" width="66" height="20" rx="10" fill="#5D8763" stroke="#1F3A33" stroke-width="3"/>
      <rect x="0" y="34" width="290" height="6" rx="3" fill="#1F3A33"/>
    </g>
    <!-- body -->
    <rect x="0" y="50" width="410" height="168" rx="18" fill="#F1EADB" stroke="#1F3A33" stroke-width="4"/>
    <!-- window band -->
    <rect x="12" y="62" width="384" height="96" rx="10" fill="#BBDCD5" stroke="#1F3A33" stroke-width="3"/>
    <!-- passengers (heads + shoulders) -->
    <g class="passengers">
      <g><circle cx="60"  cy="104" r="20" fill="#C98A63"/><path d="M40 98 a20 20 0 0 1 40 0z" fill="#2B1A14"/><rect x="40" y="120" width="40" height="20" rx="10" fill="#3F6EA6"/></g>
      <g><circle cx="150" cy="100" r="20" fill="#6E3B2A"/><rect x="130" y="120" width="40" height="20" rx="10" fill="#E0B23E"/></g>
      <g><circle cx="240" cy="104" r="20" fill="#B9764F"/><path d="M220 98 a20 20 0 0 1 40 0z" fill="#2B1A14"/><rect x="220" y="120" width="40" height="20" rx="10" fill="#C65D3F"/></g>
      <g><circle cx="330" cy="100" r="20" fill="#9B5636"/><rect x="310" y="120" width="40" height="20" rx="10" fill="#5D8763"/></g>
    </g>
    <!-- red band over lower window -->
    <rect x="12" y="130" width="384" height="28" fill="#C65D3F" stroke="#1F3A33" stroke-width="3"/>
    <!-- windscreen glint -->
    <path d="M372 74 l-12 12" stroke="#1F3A33" stroke-width="3" stroke-linecap="round"/>
    <!-- saffron band with text -->
    <rect x="0" y="172" width="408" height="22" fill="#D99A39"/>
    <text x="40" y="189" font-family="Instrument Sans, sans-serif" font-weight="700" font-size="15" letter-spacing="5" fill="#1F3A33">WISPER · INDIA</text>
    <!-- tail light -->
    <rect x="392" y="176" width="10" height="14" rx="2" fill="#C65D3F"/>
  </g>
  <!-- wheel (front; add a rear one at cx=70 if the full bus is shown) -->
  <g class="wheel" transform="translate(300 220)">
    <circle r="34" fill="#1F3A33"/>
    <g class="wheel__spin">
      <circle r="24" fill="#D99A39"/>
      <circle r="18" fill="#1F3A33"/>
      <circle r="10" fill="#7E8C86"/>
      <path d="M-22 0 H22 M0 -22 V22" stroke="#5E6B66" stroke-width="3"/>
    </g>
  </g>
  <!-- exhaust puffs -->
  <g class="exhaust" fill="#7E8580">
    <circle cx="430" cy="210" r="8" opacity=".7"/>
    <circle cx="446" cy="204" r="11" opacity=".45"/>
  </g>
</g>
```

(The bus faces **right**, exhaust is at the back on the right in the PDF because the bus is going to the right with the back showing.)

### 9.3 Hand-drawn arrow (hero note)

See §8.2: a single cubic path + 2-line arrowhead, stroke 2.2 px, round caps. Animate with stroke-dash draw-on (§10.4).

### 9.4 "How it works" icon tiles (200 × 88)

**(a) Route**: on `#EAD9B0` tile.
```html
<svg viewBox="0 0 200 88" width="200" height="88">
  <path class="route-path" d="M24 62 C 50 40, 70 46, 90 56 S 130 44, 150 34 S 172 22, 182 22" fill="none" stroke="#C65D3F" stroke-width="2.5" stroke-dasharray="5 6" stroke-linecap="round"/>
  <circle cx="24" cy="62" r="6" fill="#1F3A33"/>
  <circle cx="90" cy="56" r="7" fill="#D99A39" stroke="#1F3A33" stroke-width="2"/>
  <circle cx="132" cy="44" r="7" fill="#D99A39" stroke="#1F3A33" stroke-width="2"/>
  <line x1="182" y1="22" x2="182" y2="6" stroke="#1F3A33" stroke-width="2"/>
  <path class="flag" d="M183 6 h14 l-5 5 l5 5 h-14z" fill="#C65D3F" stroke="#1F3A33" stroke-width="1.5"/>
</svg>
```

**(b) Voice**: on `--mint-100` tile.
```html
<svg viewBox="0 0 200 88" width="200" height="88">
  <circle cx="58" cy="44" r="26" fill="#1F3A33"/>
  <g fill="#E3AA50"><rect x="47" y="36" width="4" height="16" rx="2"/><rect x="55" y="30" width="4" height="28" rx="2"/><rect x="63" y="34" width="4" height="20" rx="2"/></g>
  <g class="sound-arcs" fill="none" stroke="#2E8074" stroke-width="3" stroke-linecap="round">
    <path d="M94 34 q8 10 0 20"/><path d="M106 28 q12 16 0 32"/><path d="M118 22 q16 22 0 44"/>
  </g>
  <g class="listeners"><circle cx="150" cy="30" r="7" fill="#C98A63"/><circle cx="170" cy="46" r="8" fill="#B5472F"/><circle cx="148" cy="60" r="7" fill="#C98A63"/></g>
</svg>
```

**(c) Phone**: on `--blush-300` tile.
```html
<svg viewBox="0 0 200 88" width="200" height="88">
  <path d="M20 70 C 34 40, 50 40, 62 60" fill="none" stroke="#5D8763" stroke-width="3" stroke-linecap="round"/>
  <path d="M140 64 C 152 36, 170 34, 182 52" fill="none" stroke="#D99A39" stroke-width="3" stroke-linecap="round"/>
  <g class="phone">
    <rect x="80" y="8" width="40" height="72" rx="8" fill="#1F3A33"/>
    <rect x="85" y="16" width="30" height="56" rx="4" fill="#FFFCF3"/>
    <rect x="89" y="22" width="22" height="5" rx="2.5" fill="#C65D3F"/>
    <rect x="89" y="32" width="22" height="3" rx="1.5" fill="#A9B5AE"/>
    <rect x="89" y="39" width="16" height="3" rx="1.5" fill="#A9B5AE"/>
    <rect x="89" y="46" width="20" height="3" rx="1.5" fill="#A9B5AE"/>
  </g>
</svg>
```

### 9.5 Role picker background arches (start page)

Five tall **arch-topped panels** (`border-radius: 999px 999px 0 0`), full height, each with a monument silhouette in a slightly darker tone. Left to right:

| # | Panel colour | Border | Motif |
|---|---|---|---|
| 1 | `#E9E2C9` | `#D6CDB0` | Tomb/mosque: tall minaret bar near the top, big dome, arched door (`#DCD1B1`) |
| 2 | `#E9C6AF` | `#D9AA90` | Hawa Mahal: grid of arched windows `#D8987A` (repeat pattern), small dome on top |
| 3 | `#D6E4D7` | `#BFD3C3` | Palm tree (`#B4CDB8`) + green mound at the bottom |
| 4 | `#EFDAB1` | `#E0C38E` | Qutub-style tapering tower `#E2C38B` |
| 5 | `#D4D9C8` | `#BAC4AE` | Mountains `#C2CBB5` with snow caps `#F3EEE2` |

Sky behind: `linear-gradient(180deg, #DCEAE3, #EFE9D8)`. Panels are about 235 px wide, gap 12 px, starting at y ≈ 10 (outer ones) and y ≈ 40 (inner), and the central 3 are **behind** the content card.

```css
.arches { position:fixed; inset:0; display:flex; justify-content:center; gap:12px; padding-top:12px; z-index:0; pointer-events:none; }
.arch { width:min(235px, 17vw); border-radius:999px 999px 0 0; border:1.5px solid var(--b); background:var(--c); position:relative; overflow:hidden; }
.arch:nth-child(2), .arch:nth-child(4) { margin-top: 36px; }
.arch--mahal { background-image: radial-gradient(circle at 50% 30%, #D8987A 0 9px, transparent 10px), linear-gradient(#D8987A,#D8987A);
  background-size: 41px 64px, 0 0; background-position: 4px 300px; }
```

For the Hawa Mahal window grid use an SVG pattern (cleaner than CSS):

```html
<svg width="100%" height="100%"><defs><pattern id="mahal" width="41" height="64" patternUnits="userSpaceOnUse">
  <path d="M10 56 V24 a10 10 0 0 1 20 0 V56Z" fill="#D8987A"/></pattern></defs>
  <rect y="320" width="100%" height="100%" fill="url(#mahal)"/></svg>
```

### 9.6 Live map ("Where everyone is")

Card background `--mint-050`, map tile 290 × 200 with a **grid** (20 px cells, `#E2EDE3` 1 px lines), radius 14.

- Cities: dark dots r 5 `#1F3A33` + label 11 px.
- Routes: dashed paths (dash 6/5, width 2.5):
  - Golden Triangle (Delhi → Agra → Jaipur) `#C65D3F`
  - Desert Loop (Jaipur → Jodhpur → Jaisalmer) `#D99A39`
  - Kerala (Kochi → Alleppey) `#2E8074`
- Live bus markers: filled circle r 7 in route colour + **halo ring** r 12 (25 % opacity) that pulses (§10.8). Labels bold: "Jaipur · B12", "Jodhpur · DL", "Alleppey · KB".
- Caption: "Not to scale — positions come from each guide's phone." (12 px muted).

```html
<svg viewBox="0 0 290 200" class="livemap">
  <defs><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#E2EDE3"/></pattern></defs>
  <rect width="290" height="200" rx="14" fill="url(#grid)"/>
  <path class="route" d="M232 50 C 200 56, 180 44, 150 52 S 110 60, 90 70" stroke="#C65D3F"/>
  <path class="route" d="M90 70 C 60 76, 44 80, 42 96 S 46 120, 50 138" stroke="#D99A39"/>
  <path class="route" d="M200 150 L 228 188" stroke="#2E8074"/>
  <g class="city"><circle cx="232" cy="50" r="5"/><text x="226" y="38">Delhi</text></g>
  <g class="city"><circle cx="150" cy="52" r="5"/><text x="140" y="40">Agra</text></g>
  <g class="city"><circle cx="50"  cy="138" r="5"/><text x="60" y="142">Jaisalmer</text></g>
  <g class="city"><circle cx="200" cy="150" r="5"/><text x="208" y="146">Kochi</text></g>
  <g class="bus-dot" style="--c:#C65D3F"><circle class="halo" cx="90" cy="70" r="12"/><circle cx="90" cy="70" r="7"/><text x="60" y="94" class="b">Jaipur · B12</text></g>
  <g class="bus-dot" style="--c:#D99A39"><circle class="halo" cx="42" cy="104" r="12"/><circle cx="42" cy="104" r="7"/><text x="56" y="108" class="b">Jodhpur · DL</text></g>
  <g class="bus-dot" style="--c:#2E8074"><circle class="halo" cx="215" cy="170" r="12"/><circle cx="215" cy="170" r="7"/><text x="140" y="196" class="b">Alleppey · KB</text></g>
</svg>
```

```css
.livemap .route { fill:none; stroke-width:2.5; stroke-dasharray:6 5; stroke-linecap:round; }
.livemap .city circle { fill: var(--forest-900); }
.livemap text { font: 500 11px var(--font-ui); fill: var(--forest-900); }
.livemap text.b { font-weight: 700; }
.bus-dot circle { fill: var(--c); }
.bus-dot .halo { opacity:.25; transform-box: fill-box; transform-origin: center; animation: halo 2.4s ease-out infinite; }
```

### 9.7 Big microphone button (guide console)

Saffron ring `#D99A39` 8 px, inner circle `#F1DAA8` 140 px, mic icon forest 40 px. Text "Tap to talk" below; handwritten "everyone hears you, even at the back" in saffron Caveat.

### 9.8 Traveller "NEXT UP" van

On saffron card, bottom part shows a road strip and a **minivan**:

```html
<svg viewBox="0 0 340 130" class="nextup-van">
  <rect x="0" y="88" width="340" height="16" fill="#414A47"/>
  <rect x="0" y="94" width="340" height="3" fill="#D5C39B"/>
  <rect x="0" y="104" width="340" height="10" fill="#414A47"/>
  <line x1="0" y1="118" x2="340" y2="118" stroke="#1F3A33" stroke-width="2" stroke-dasharray="4 4"/>
  <g class="van" transform="translate(100 10)">
    <path d="M20 30 L44 8 H150 a10 10 0 0 1 10 10 V82 H8 V44 Z" fill="#F1EADB" stroke="#1F3A33" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M26 34 L46 16 H62 V40 H26Z" fill="#2E8074" stroke="#1F3A33" stroke-width="3"/>
    <rect x="70" y="16" width="80" height="26" rx="5" fill="#BBDCD5" stroke="#1F3A33" stroke-width="3"/>
    <rect x="8" y="56" width="152" height="10" fill="#C65D3F"/>
    <g class="wheel" transform="translate(38 84)"><circle r="11" fill="#1F3A33"/><circle r="5" fill="#9AA39F"/></g>
    <g class="wheel" transform="translate(130 84)"><circle r="11" fill="#1F3A33"/><circle r="5" fill="#9AA39F"/></g>
  </g>
</svg>
```

### 9.9 Small icons (inline, no library)

```html
<!-- mic -->
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>
<!-- check -->
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
<!-- pin -->
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>
<!-- alert (Help tab) -->
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.5v.01"/></svg>
```

---

## 10. Animations

All proposed (the PDF is static). Principles: **slow, looping, low-amplitude** ("calm companion"). Everything disabled under `prefers-reduced-motion` (§6.2).

### 10.1 Master list

| # | Element | Animation | Timing |
|---|---|---|---|
| A1 | Hero text | Eyebrow, H1 lines, subtitle, buttons **fade up** 16 px, staggered | 600 ms each, 80 ms stagger, `--ease-out` |
| A2 | Bus | **Drives in** from x = −520 to final x, then idles | 1.8 s `cubic-bezier(.2,.8,.2,1)`, delay 300 ms |
| A3 | Bus body | **Idle bob** 2 px up/down (engine rumble) | 0.9 s infinite alternate |
| A4 | Wheel | **Rotates** fast during drive-in, then slowly | 0.6 s/turn while driving, 6 s/turn idle |
| A5 | Road dashes | **Scroll left** 210 px loop (gives motion while the bus idles) | 2.2 s linear infinite |
| A6 | Exhaust | Puffs **grow + fade + drift right** | 1.6 s infinite, two puffs offset 0.8 s |
| A7 | Luggage | Tiny **jiggle** −1°/+1° | 1.8 s infinite |
| A8 | Clouds | **Drift** ±30 px horizontally | 22 s and 28 s, ease-in-out alternate |
| A9 | Birds | **Flap** (scaleY .6↔1) + slow float | 0.5 s flap, 6 s float |
| A10 | Sun glow | **Breathe** scale 1 ↔ 1.08, opacity .8 ↔ 1 | 5 s infinite |
| A11 | Temple flag | **Wave** skewY ±6° | 1.4 s infinite |
| A12 | Hills | **Parallax** on scroll (back 0.15×, front 0.3×) | JS, rAF |
| A13 | Handwritten note | Text **writes in** (clip-path reveal), arrow **draws** | 1.2 s + 0.6 s, after bus arrives |
| A14 | Step cards | **Reveal on scroll** (fade up 24 px) + hover lift with growing hard shadow | 500 ms, 100 ms stagger |
| A15 | Route icon | Dashed path **marches** (stroke-dashoffset) | 1.5 s linear infinite |
| A16 | Voice icon | Sound arcs **ripple** opacity in sequence | 1.6 s infinite |
| A17 | Pinned cards | **Drop & swing** in (from −30 px, rotate settles to resting angle) | 900 ms spring, stagger 120 ms |
| A18 | Voice note card | Waveform bars **play** when visible: played bars fill to 8/40 | 1.4 s |
| A19 | CTA ticket | **Tear wiggle** on hover of stub (rotate stub 1.5°) | 300 ms |
| A20 | Role cards (start) | Select: radio fills, card lifts, border forest | 200 ms |
| A21 | Continue button | Disabled → enabled colour transition, arrow nudge | 300 ms |
| A22 | Dashboard stats | **Count-up** numbers on load | 900 ms |
| A23 | Progress bars | Grow from 0 to value | 800 ms, stagger |
| A24 | Map | Routes march, bus dots **halo pulse** | 2.4 s infinite |
| A25 | Mic button | Idle **breathe**; while held: 3 **ripple rings** expanding | 2 s / 1.2 s |
| A26 | Headcount | Tap: checkbox **pops** (scale .8 → 1.1 → 1), count **ticks** | 250 ms |
| A27 | Traveller van | **Bounce** 2 px + wheels spin + road dashes scroll | 0.7 s / 1 s |
| A28 | "New" badge | Single **pulse** on arrival | 600 ms × 2 |

### 10.2 `animations.css`

```css
/* ---------- keyframes ---------- */
@keyframes fadeUp   { from { opacity:0; transform: translateY(16px);} to { opacity:1; transform:none; } }
@keyframes driveIn  { from { transform: translate(-520px, 250px);} to { transform: translate(-120px, 250px);} }
@keyframes bob      { from { transform: translateY(0);} to { transform: translateY(-2px);} }
@keyframes spin     { to { transform: rotate(360deg);} }
@keyframes dashes   { to { transform: translateX(-210px);} }
@keyframes puff     { 0% { transform: translate(0,0) scale(.6); opacity:.7;} 100% { transform: translate(40px,-14px) scale(1.8); opacity:0;} }
@keyframes jiggle   { 0%,100% { transform: rotate(-1deg);} 50% { transform: rotate(1deg);} }
@keyframes drift    { from { transform: translateX(-30px);} to { transform: translateX(30px);} }
@keyframes flap     { 0%,100% { transform: scaleY(1);} 50% { transform: scaleY(.55);} }
@keyframes float    { 0%,100% { transform: translate(0,0);} 50% { transform: translate(14px,-6px);} }
@keyframes breathe  { 0%,100% { transform: scale(1); opacity:.85;} 50% { transform: scale(1.08); opacity:1;} }
@keyframes wave     { 0%,100% { transform: skewY(0);} 50% { transform: skewY(-8deg);} }
@keyframes draw     { to { stroke-dashoffset: 0; } }
@keyframes write    { from { clip-path: inset(0 100% 0 0);} to { clip-path: inset(0 0 0 0);} }
@keyframes march    { to { stroke-dashoffset: -22; } }
@keyframes ripple   { 0% { opacity:.2;} 30% { opacity:1;} 60%,100% { opacity:.2;} }
@keyframes halo     { 0% { transform: scale(.7); opacity:.45;} 100% { transform: scale(1.9); opacity:0;} }
@keyframes ring     { from { transform: scale(1); opacity:.5;} to { transform: scale(1.9); opacity:0;} }
@keyframes pop      { 0% { transform: scale(.8);} 60% { transform: scale(1.12);} 100% { transform: scale(1);} }
@keyframes barPulse { from { transform: scaleY(.7);} to { transform: scaleY(1.15);} }
@keyframes dropSwing{
  0%   { opacity:0; transform: translateY(-30px) rotate(calc(var(--rot) * -3)); }
  60%  { opacity:1; transform: translateY(var(--y,0)) rotate(calc(var(--rot) * 1.6)); }
  80%  { transform: translateY(var(--y,0)) rotate(calc(var(--rot) * .7)); }
  100% { transform: translateY(var(--y,0)) rotate(var(--rot)); }
}

/* ---------- hero ---------- */
.hero__copy > * { opacity:0; animation: fadeUp .6s var(--ease-out) forwards; }
.hero__copy > :nth-child(1) { animation-delay: .05s; }
.hero__copy > :nth-child(2) { animation-delay: .13s; }
.hero__copy > :nth-child(3) { animation-delay: .21s; }
.hero__copy > :nth-child(4) { animation-delay: .29s; }

#bus { animation: driveIn 1.8s cubic-bezier(.2,.8,.2,1) .3s both; }
#bus .bus-body { animation: bob .9s ease-in-out 2.1s infinite alternate; }
/* spin only the inner group so the wheel's translate() attribute is untouched */
#bus .wheel__spin { transform-box: fill-box; transform-origin: center; animation: spin .6s linear .3s 3, spin 6s linear 2.1s infinite; }
.van .wheel { transform-box: fill-box; transform-origin: center; }
#bus .luggage > * { transform-box: fill-box; transform-origin: 50% 100%; animation: jiggle 1.8s ease-in-out infinite; }
#bus .luggage > :nth-child(2n) { animation-delay: -.9s; }
#bus .exhaust circle { transform-box: fill-box; transform-origin: center; animation: puff 1.6s ease-out infinite; }
#bus .exhaust circle:nth-child(2) { animation-delay: .8s; }

.road-dashes { animation: dashes 2.2s linear infinite; }
.cloud--1 { animation: drift 22s ease-in-out infinite alternate; }
.cloud--2 { animation: drift 28s ease-in-out -6s infinite alternate-reverse; }
#birds { animation: float 6s ease-in-out infinite; }
.bird { transform-box: fill-box; transform-origin: center; animation: flap .5s ease-in-out infinite; }
.bird--2 { animation-delay: -.2s; } .bird--3 { animation-delay: -.35s; }
.sun-glow { transform-box: fill-box; transform-origin: center; animation: breathe 5s ease-in-out infinite; }
.flag { transform-box: fill-box; transform-origin: 0 50%; animation: wave 1.4s ease-in-out infinite; }

.hero__note { opacity:0; animation: fadeUp .4s ease 2.0s forwards; }
.hero__note-arrow path { stroke-dasharray: 120; stroke-dashoffset: 120; animation: draw .6s ease-out 2.9s forwards; }
.hero__note > :not(svg) { animation: write 1.2s steps(26) 2.0s both; }

/* ---------- scroll reveal (JS adds .is-in) ---------- */
[data-reveal] { opacity:0; transform: translateY(24px); transition: opacity .5s var(--ease-out), transform .5s var(--ease-out); }
[data-reveal].is-in { opacity:1; transform:none; }
.how__grid > :nth-child(2) { transition-delay: .1s; }
.how__grid > :nth-child(3) { transition-delay: .2s; }

.route-path { animation: march 1.5s linear infinite; }
.sound-arcs path { animation: ripple 1.6s ease-in-out infinite; }
.sound-arcs path:nth-child(2) { animation-delay: .2s; }
.sound-arcs path:nth-child(3) { animation-delay: .4s; }

.roles.is-in .pin-card { animation: dropSwing .9s var(--ease-spring) both; }
.roles.is-in .pin-card:nth-child(2) { animation-delay: .12s; }
.roles.is-in .pin-card:nth-child(3) { animation-delay: .24s; }

.ticket__stub { transition: transform .3s var(--ease-spring); transform-origin: 0 50%; }
.ticket:hover .ticket__stub { transform: rotate(1.2deg); }

/* ---------- apps ---------- */
.livemap .route { animation: march 1.8s linear infinite; }
.mic { animation: breathe 2s ease-in-out infinite; }
.mic.is-recording::before, .mic.is-recording::after, .mic.is-recording .mic__ring {
  content:""; position:absolute; inset:-8px; border-radius:50%; border:3px solid var(--saffron-500); animation: ring 1.2s ease-out infinite; }
.mic.is-recording::after { animation-delay:.4s; } .mic.is-recording .mic__ring { animation-delay:.8s; }
.check.is-on { animation: pop .25s var(--ease-spring); }
.van { animation: bob .35s ease-in-out infinite alternate; }
.chip--new { animation: pop .6s var(--ease-spring) 2; }
```

---

## 11. Page 2: Role picker / sign up (`start.html`)

Background: the 5 arches (§9.5) fixed behind everything. Content column 736 px wide, centred.

1. **Back link** pill (top-left of the column): `← Back to wisper` (cream `#FBF6EA`, 1 px `--line` border, 40 px tall).
2. **Hero glass card** (736 × 200, radius 28): `background: rgba(253,248,236,.88); backdrop-filter: blur(6px); border:1px solid #E7DEC8`. Content centred: eyebrow `YOUR GROUP TRAVEL COMPANION`, H1 display-md 60 px "Travel, made easier.", paragraph "Choose your space to get started. Everyone travels better when they’re in sync."
3. **Stepper** bar (736 × 56, radius 18, same glass style), 3 columns:
   - `1` filled forest circle · **Choose a role** / "Agency · Guide · Tourist"
   - `2` outlined circle · **Sign up** / "Choose a role first"
   - `3` outlined circle · **Start your journey** / "Your group, all in sync"
4. **Role cards** (3 × 234 × 188, gap 16): glass cream, centred 50 × 50 mint icon tile (`building-2`, `map-pin`, `briefcase` in teal-forest), title Bricolage 22 px, 2-line description, **radio** circle top-right (22 px, 1.5 px `#8E9A92`).
   - Travel agency: "Plan routes, run groups, assign guides."
   - Guide: "Lead the day, count heads, speak to all."
   - Tourist: "See the plan, hear your guide, never get lost."
5. **Continue as you →** button: disabled sage until a role is chosen; then reads "Continue as **agency** →" / "guide" / "tourist" (the gap in "Continue as  you" in the PDF is the placeholder for the role word).
6. Caption "A single shared journey, designed around the people taking it."
7. **Demo pill**: "Try the demo: agency · guide · tourist" (links underlined) → agency.html, guide.html, traveller.html.

Selected card state: border `2px solid var(--forest-900)`, radio filled with forest + cream dot, `transform: translateY(-4px)`, `box-shadow: 6px 6px 0 var(--mint-100)`. Step 2 subtitle changes to "As an agency" etc.

```html
<main class="start">
  <a class="back-pill" href="index.html">← Back to wisper</a>
  <section class="glass hero-card">
    <p class="eyebrow">Your group travel companion</p>
    <h1 class="display-md" style="font-size:60px">Travel, made easier.</h1>
    <p>Choose your space to get started. Everyone travels better<br>when they’re in sync.</p>
  </section>
  <ol class="glass stepper">
    <li class="is-current"><b>1</b><span>Choose a role<small>Agency · Guide · Tourist</small></span></li>
    <li><b>2</b><span>Sign up<small id="step2sub">Choose a role first</small></span></li>
    <li><b>3</b><span>Start your journey<small>Your group, all in sync</small></span></li>
  </ol>
  <fieldset class="roles-pick">
    <legend class="sr-only">Choose a role</legend>
    <label class="role-card glass"><input type="radio" name="role" value="agency">
      <span class="role-card__icon"><!-- building icon --></span>
      <span class="role-card__title">Travel agency</span>
      <span class="role-card__text">Plan routes, run groups, assign guides.</span>
    </label>
    <!-- guide, tourist -->
  </fieldset>
  <button class="btn btn--primary continue" disabled>Continue as <span id="roleWord">you</span> <span class="arrow">→</span></button>
  <p class="start__caption">A single shared journey, designed around the people taking it.</p>
  <p class="demo-pill">Try the demo: <a href="agency.html">agency</a> · <a href="guide.html">guide</a> · <a href="traveller.html">tourist</a></p>
</main>
```

```css
.start { position:relative; z-index:1; width:min(736px, 100% - 32px); margin: 32px auto 80px; display:grid; gap:16px; justify-items:center; }
.glass { background: rgba(253,248,236,.88); backdrop-filter: blur(6px); border:1px solid #E7DEC8; border-radius: 22px; }
.back-pill { justify-self:start; height:40px; padding:0 16px; display:inline-flex; align-items:center; border-radius:999px; background:#FBF6EA; border:1px solid var(--line); text-decoration:none; font-weight:500; color:var(--forest-900); }
.hero-card { width:100%; text-align:center; padding: 36px 24px 32px; border-radius:28px; }
.stepper { width:100%; list-style:none; margin:0; padding:10px 16px; display:grid; grid-template-columns:repeat(3,1fr); }
.stepper li { display:flex; gap:10px; align-items:center; }
.stepper b { width:32px; height:32px; border-radius:50%; display:grid; place-items:center; border:1.5px solid #B9B29E; font-size:13px; }
.stepper .is-current b, .stepper .is-done b { background:var(--forest-900); color:var(--cream-100); border-color:var(--forest-900); }
.stepper span { font-weight:600; color:var(--forest-900); font-size:14px; display:grid; }
.stepper small { font-weight:400; color:var(--ink-500); font-size:12px; }
.roles-pick { border:0; padding:0; margin:0; width:100%; display:grid; grid-template-columns:repeat(3,1fr); gap:16px; }
.role-card { position:relative; display:grid; justify-items:center; text-align:center; gap:8px; padding:28px 20px 24px; cursor:pointer;
  transition: transform .2s var(--ease-out), box-shadow .2s, border-color .2s; }
.role-card input { position:absolute; top:14px; right:14px; appearance:none; width:22px; height:22px; border-radius:50%; border:1.5px solid #8E9A92; margin:0; }
.role-card input:checked { background: var(--forest-900); border-color: var(--forest-900); box-shadow: inset 0 0 0 5px var(--forest-900), inset 0 0 0 11px var(--cream-50); }
.role-card:has(input:checked) { border:2px solid var(--forest-900); transform: translateY(-4px); box-shadow: 6px 6px 0 var(--mint-100); }
.role-card__icon { width:50px; height:50px; border-radius:12px; background:var(--mint-100); color:#2E6B5F; display:grid; place-items:center; }
.role-card__title { font-family:var(--font-display); font-weight:700; font-size:22px; color:var(--forest-900); }
.role-card__text { font-size:14px; color:var(--ink-700); }
.continue { margin-top: 8px; height:52px; padding:0 24px; }
.demo-pill { background:#FBF6EA; border-radius:999px; padding:8px 14px; font-size:13.5px; }
```

---

## 12. Page 3: Agency dashboard (`agency.html`)

Grid: **sidebar 240 px** (forest, full height) + **main** (cream, padding 28 px 32 px).

### 12.1 Sidebar
- Logo with **saffron** tile + "AGENCY" tag (saffron, 11 px, tracking .14em).
- Nav items (14.5 px 500, cream 85%, 40 px tall, radius 10, icon 18 px):
  Overview (active: cream bg `#EAF1E9`, forest text) · Trips & routes · Groups · Guides · Bookings · Messages **4** (terracotta badge) · Settings.
- Bottom: **note card** (`--forest-800`, radius 16): Caveat saffron "3 buses out today" + "Batch 12 is ahead of schedule. Nice."
- User: avatar `ST` (saffron) **Saffron Trails** / "Jaipur · Admin".

### 12.2 Header
- "Monday, 30 November" (13 px muted) / **Good evening, Saffron Trails.** (display-md). Greeting is time-based (morning < 12, afternoon < 17, evening).
- Right: search input (pill, 280 px, "Search trips, travellers, guides", search icon) + `+ New trip` (primary sm).

### 12.3 Stat cards (4 in a row, 170 px tall, radius 16)

| Card | Style | Label | Number | Sub |
|---|---|---|---|---|
| 1 | **Dark** forest, cream text | Groups on the road | 3 | Rajasthan ×2 · Kerala ×1 (saffron) |
| 2 | Cream | Travellers out today | 56 | All accounted for at last count |
| 3 | Cream | Guides on duty | 3/5 (the "/5" smaller, muted) | Neha and Imran are off |
| 4 | **Blush**, terracotta border | Needs your attention | 3 (terracotta) | 1 delay · 1 unassigned trip |

### 12.4 Trips panel (left, ~ 2/3 width)
- Title "Trips" + **segmented control** (pill, `#EFE8D6` track): **All** (forest filled) · On the road · Upcoming.
- Trip rows (cream inner cards, 1 px line, radius 14, 76 px tall, gap 10):
  - **Code tile** 44 × 44 radius 10 (tinted: B12 blush, DL sand, KB mint, VG lavender, HS mint-grey) with bold code.
  - Name (title-sm) / route `Delhi → Agra → Jaipur` / **progress bar** (160 × 4, track `#EFE8D6`, fill colour per trip) / meta "Day 3 of 6 · Amber Fort this morning".
  - Guide label + name (bold). Group label + count.
  - Status chip on the right.

| Code | Trip | Route | Progress | Meta | Guide | Group | Status |
|---|---|---|---|---|---|---|---|
| B12 | Golden Triangle · Batch 12 | Delhi → Agra → Jaipur | 3/6 terracotta | Day 3 of 6 · Amber Fort this morning | Arjun Rathore | 18 people | On schedule (ok) |
| DL | Rajasthan Desert Loop | Jodhpur → Jaisalmer → Bikaner | 5/8 saffron | Day 5 of 8 · Mehrangarh Fort | Kavya Shekhawat | 24 people | 25 min late (late) |
| KB | Kerala Backwaters | Kochi → Alleppey → Kumarakom | 2/5 teal | Day 2 of 5 · Houseboat check-in 12:00 | Thomas Varghese | 14 people | On schedule |
| VG | Varanasi Ghats Weekend | Assi Ghat → Sarnath | 0 | Departs Fri, 4 Dec | Neha Mishra | 12 of 16 | Upcoming (neutral) |
| HS | Himachal Spring Drive | Shimla → Manali | 0 | Departs Fri, 11 Dec | Not assigned | 9 of 20 | Needs guide (alert) |

### 12.5 Right column
- **Where everyone is** card (mint-050 bg, mint border): title + "Live · 2 min ago" (12 px muted, the dot pulses) + live map (§9.6).
- **Needs attention** card: 3 items separated by 1 px lines, each with a 8 px dot (saffron / terracotta / teal):
  1. **Desert Loop is 25 min behind** at Mehrangarh. Kavya has told the Jaisalmer hotel. — "9:48 am · from Kavya Shekhawat"
  2. **Himachal Spring Drive has no guide.** Departs 11 Dec. — button `Assign a guide` (primary sm)
  3. **1 traveller in Batch 12** hasn't played the 10:02 voice note. — "Arjun can see this too"

### 12.6 Next departures table (full width)
Header "Next departures" + link "See all bookings →". Columns: TRIP · DEPARTS · SEATS · GUIDE · VEHICLE · STATUS (11 px uppercase muted headers, rows 52 px, 1 px dividers).

| Trip | Departs | Seats | Guide | Vehicle | Status |
|---|---|---|---|---|---|
| Varanasi Ghats Weekend / Varanasi · 3 days | Fri, 4 Dec | 12 / 16 | Neha Mishra | Tempo Traveller · UP65 | Ready |
| Golden Triangle · Batch 13 / Delhi → Agra → Jaipur · 6 days | Mon, 7 Dec | 16 / 18 | Arjun Rathore | Mini coach · RJ14 | Ready |
| Himachal Spring Drive / Shimla → Manali · 7 days | Fri, 11 Dec | 9 / 20 | **Not assigned** (terracotta) | Mini coach · HP01 | Needs guide |
| Goa Monsoon Slow Week / North Goa · 5 days | Sat, 19 Dec | 6 / 14 | Imran Shaikh | — | Filling up |

```css
.app { display:grid; grid-template-columns: 240px 1fr; min-height:100vh; }
.side { background:var(--forest-900); color:var(--cream-100); padding:20px 16px; display:flex; flex-direction:column; gap:6px; position:sticky; top:0; height:100vh; }
.side a { display:flex; align-items:center; gap:12px; height:40px; padding:0 12px; border-radius:10px; color:rgba(247,241,229,.85); text-decoration:none; font-weight:500; }
.side a:hover { background: var(--forest-800); }
.side a[aria-current="page"] { background:#EAF1E9; color:var(--forest-900); }
.side .badge { margin-left:auto; background:var(--terracotta-500); color:#fff; font-size:11px; font-weight:700; border-radius:999px; padding:1px 7px; }
.side__note { margin-top:auto; background:var(--forest-800); border-radius:16px; padding:14px 16px; font-size:13px; }
.side__note .hand { color: var(--saffron-500); font-size: 22px; display:block; }
.main { padding: 28px 32px 48px; display:grid; gap:20px; align-content:start; }
.stats { display:grid; grid-template-columns:repeat(4,1fr); gap:16px; }
.stat { border-radius:16px; padding:18px 20px; background:var(--cream-50); border:1px solid var(--line); min-height:132px; display:grid; align-content:space-between; }
.stat__num { font-family:var(--font-display); font-weight:800; font-size:40px; color:var(--forest-900); line-height:1; }
.stat__num small { font-size:20px; color: var(--ink-500); }
.stat--dark { background:var(--forest-900); color:var(--cream-100); border-color:transparent; }
.stat--dark .stat__num { color:var(--cream-100); } .stat--dark .stat__sub { color:var(--saffron-500); }
.stat--alert { background:var(--blush-200); border-color:#EDBFA9; } .stat--alert .stat__num { color:var(--terracotta-600); }
.board { display:grid; grid-template-columns: 1fr 300px; gap:20px; }
.seg { display:inline-flex; background:#EFE8D6; border-radius:999px; padding:4px; }
.seg button { border:0; background:transparent; height:32px; padding:0 14px; border-radius:999px; font-weight:600; color:var(--forest-900); }
.seg button[aria-pressed="true"] { background:var(--forest-900); color:var(--cream-100); }
.trip { display:grid; grid-template-columns: 44px 1.6fr 1fr .8fr auto; gap:16px; align-items:center; padding:14px 16px; border:1px solid var(--line); border-radius:14px; background:var(--cream-50); transition: transform .2s, box-shadow .2s; }
.trip:hover { transform: translateY(-2px); box-shadow: var(--shadow-soft); }
.trip__code { width:44px; height:44px; border-radius:10px; display:grid; place-items:center; font-weight:700; font-size:13px; color:var(--forest-900); background:var(--tile); }
.bar { height:4px; width:160px; background:#EFE8D6; border-radius:2px; overflow:hidden; margin:6px 0; }
.bar > i { display:block; height:100%; width:0; background:var(--fill); border-radius:2px; transition: width .8s var(--ease-out); }
table.dep { width:100%; border-collapse:collapse; font-size:14px; }
table.dep th { text-align:left; font-size:11px; letter-spacing:.1em; text-transform:uppercase; color:var(--ink-500); font-weight:600; padding:10px 12px; border-bottom:1px solid var(--line); }
table.dep td { padding:12px; border-bottom:1px solid var(--line); }
table.dep tr:hover td { background: #FBF6EA; }
```

---

## 13. Page 4: Guide console (`guide.html`)

### 13.1 Top bar
Forest bar 70 px: logo (saffron tile) + `GUIDE` outlined pill tag (saffron text/border) · nav tabs **Today** (active: cream pill, forest text) · Itinerary · Group · Agency chat · right: "Arjun Rathore / Saffron Trails" + avatar AR (terracotta).

### 13.2 Header
"Golden Triangle · Batch 12 · Day 3 of 6" (13 px) / **Jaipur, the Pink City.** (display-md). Right: weather pill "31° · clear · sunset 5:36" (outlined) + `Call agency` (blush button).

### 13.3 Three columns (≈ 425 / 475 / 385 px, gap 20)

**A. Headcount card** (cream):
- "Headcount" + link "Start new count" (terracotta underlined) / "Tap a name as they board".
- **Count box** (blush, radius 16, 84 px tall): **17**/18 (Bricolage 52 px terracotta, "/18" 24 px) + "Still waiting for Rohan."
- Scrollable list (max-height 540 px, thin custom scrollbar): avatar · name (15 px 600) / "Seat 3A" · checkbox (32 px, radius 8, teal fill + white check when on; empty cream with grey border when off). The missing traveller row has blush background + "Seat 3B · not on board yet".
- 18 travellers (§16).

**B. Speak to the group** (dark forest card, radius 24):
- "Speak to the group" (cream) / "Goes to all 18 phones. Transcribed automatically."
- **Mic button** (§9.7) 128 px, centred, "Tap to talk", Caveat saffron "everyone hears you, even at the back".
- `QUICK MESSAGES` (eyebrow, cream 70%): 4 cream pills: "Back to the bus in 10 minutes", "Meet me at the main gate", "Lunch is here — table by the window", "Photo stop, 5 minutes". Tap → sends as text, appears at top of Sent today.
- `SENT TODAY`: message cards (`--forest-800`, radius 14): meta "10:02 · voice · 0:14" + **Heard by 17 / 18** (saffron when not all heard, mint `#8FD0B5` when 18/18) + transcript (16 px cream).
  - 10:02 · 0:14 · 17/18 · "Bus leaves from Gate 2 at 10:15, not the main entrance. Look for the yellow flag."
  - 9:10 · 0:22 · 18/18 · "Elephant rides are not part of the plan — please walk up with me via the Suraj Pol ramp."
  - 7:42 · 0:09 · 18/18 · "Good morning everyone. Water bottles and caps, it will be hot at the fort."

**C. Today's stops** (cream): "Today's stops" / "Mini coach RJ14 · driver Suresh". Vertical timeline (2 px `#E4DCC8` line at left), dots 14 px:
- Done: teal filled dot; title struck through.
- Now: terracotta dot with halo; **blush card** with "10:15 · NOW" (terracotta 600).
- Upcoming: hollow dot (2 px `#B9B29E`).

| Time | Title | Sub | State |
|---|---|---|---|
| 8:00 · done | ~~Amber Fort~~ | Walked up via Suraj Pol | done |
| 10:15 · NOW | Bus leaves · Gate 2 | Look for the yellow flag | now |
| 10:45 | Panna Meena ka Kund | Stepwell · 30 min | next |
| 13:00 | Lunch · LMB, Johari Bazaar | Table for 19 booked | next |
| 15:00 | City Palace | Udai Pol entrance | next |
| 17:00 | Free time · Bapu Bazaar | Pickup 18:30 at Sanganeri Gate | next |

Bottom: **Note from the agency** (sand card): "Vikram needs a wheelchair at City Palace — booked at the Udai Pol entrance."

```css
.guide-grid { display:grid; grid-template-columns: 1fr 1.12fr .92fr; gap:20px; align-items:start; }
.count-box { background:var(--blush-200); border-radius:16px; padding:16px 18px; display:flex; align-items:center; gap:16px; }
.count-box__n { font-family:var(--font-display); font-weight:800; font-size:52px; color:var(--terracotta-600); line-height:1; letter-spacing:-.03em; }
.count-box__n small { font-size:24px; }
.pax { list-style:none; margin:12px 0 0; padding:0 6px 0 0; max-height:540px; overflow:auto; }
.pax li { display:flex; align-items:center; gap:12px; padding:8px 10px; border-radius:12px; }
.pax li.is-missing { background: var(--blush-200); }
.check { margin-left:auto; width:32px; height:32px; border-radius:8px; border:2px solid #CFC8B5; background:var(--cream-50); display:grid; place-items:center; color:#fff; }
.check.is-on { background:var(--teal-600); border-color:var(--teal-600); }
.mic { position:relative; width:128px; height:128px; border-radius:50%; background:#F1DAA8; border:8px solid var(--saffron-500); display:grid; place-items:center; color:var(--forest-900); margin: 24px auto 12px; }
.quick { display:flex; flex-wrap:wrap; gap:10px; }
.quick button { background:var(--cream-50); border:0; border-radius:999px; height:38px; padding:0 16px; font-size:14px; color:var(--forest-900); transition: transform .15s; }
.quick button:hover { transform: translateY(-2px); }
.sent { background:var(--forest-800); border-radius:14px; padding:14px 16px; }
.sent__meta { display:flex; justify-content:space-between; font-size:12.5px; color:rgba(247,241,229,.7); }
.sent__heard { color: var(--saffron-500); font-weight:600; }
.sent__heard.is-all { color:#8FD0B5; }
.stops { list-style:none; margin:0; padding:0 0 0 28px; position:relative; }
.stops::before { content:""; position:absolute; left:7px; top:8px; bottom:8px; width:2px; background:var(--line); }
.stop { position:relative; padding:8px 12px 14px; }
.stop::before { content:""; position:absolute; left:-28px; top:12px; width:14px; height:14px; border-radius:50%; border:2px solid #B9B29E; background:var(--cream-50); }
.stop.is-done::before { background:var(--teal-600); border-color:var(--teal-600); }
.stop.is-done .stop__title { text-decoration: line-through; }
.stop.is-now { background:var(--blush-200); border-radius:14px; }
.stop.is-now::before { background:var(--terracotta-500); border-color:var(--terracotta-500); box-shadow:0 0 0 4px rgba(198,93,63,.25); }
.stop.is-now .stop__time { color:var(--terracotta-600); font-weight:600; }
```

---

## 14. Page 5: Traveller mobile app (`traveller.html`)

Design frame **390 × 844**. On desktop, centre a 390 px column (optionally inside a phone bezel). Background `--cream-100`, padding 20 px.

1. Header: "Day 3 of 6 · Jaipur" (15 px muted) / **Hi Meera.** (Bricolage 40 px) · right: 48 × 48 forest rounded square (radius 14) with saffron waveform mini-logo (opens voice notes).
2. **NEXT UP card** (radius 24, 1.5 px forest border): top `--saffron-500`, bottom (below road) `--saffron-400`.
   - `NEXT UP` eyebrow (forest/brown `#6B3A12`) / **Bus leaves Gate 2 at 10:15** (Bricolage 32 px) / "That's in about **12** minutes. Look for the yellow flag." (live countdown).
   - Van illustration (§9.8) on a road strip with dotted line under.
   - Buttons: `Show me the way` (forest, 56 px, flex 1) + `I'm on it` (outlined forest, 120 px). Tapping "I'm on it" → button becomes "On my way ✓" (mint) and the guide's headcount marks this traveller.
3. **Voice note card** (cream, radius 22, line border): avatar AR · **Arjun · your guide** / "10:02 · voice note" · `New` chip (terracotta). Player (§7.6) with bigger play (56 px). Transcript quote.
4. **Later today** card: "Later today" + "Full plan →" (terracotta 600). Rows: `10:45  Panna Meena ka Kund` · `13:00  Lunch, Johari Bazaar` · `15:00  City Palace` (time 600 muted, 1 px dividers).
5. **Bottom tab bar** (fixed, cream `#FFFCF3`, top border, 84 px incl. safe area): **Today** (active: forest rounded block, cream icon + label) · Route · Group · **Help** (terracotta icon + text, alert-circle).

```css
.phone { width:min(390px,100%); margin-inline:auto; min-height:100vh; padding:24px 20px 110px; }
.next { border:1.5px solid var(--forest-900); border-radius:24px; overflow:hidden; background:linear-gradient(var(--saffron-500) 0 74%, var(--saffron-400) 74%); }
.next__body { padding:22px 22px 0; }
.next h2 { font-size:32px; line-height:1.05; letter-spacing:-.03em; }
.next__actions { display:flex; gap:12px; padding:16px 20px 22px; }
.next__actions .btn { --h:56px; font-size:17px; }
.next__actions .btn--primary { flex:1; }
.tabbar { position:fixed; left:0; right:0; bottom:0; background:var(--cream-50); border-top:1px solid var(--line); display:grid; grid-template-columns:repeat(4,1fr); gap:8px; padding:10px 12px calc(10px + env(safe-area-inset-bottom)); max-width:390px; margin-inline:auto; }
.tabbar a { display:grid; justify-items:center; gap:4px; padding:10px 0; border-radius:16px; text-decoration:none; font-size:13px; font-weight:600; color:var(--forest-900); }
.tabbar a[aria-current="page"] { background:var(--forest-900); color:var(--cream-100); }
.tabbar a.help { color: var(--terracotta-600); }
```

---

## 15. JavaScript (interactions)

### 15.1 `landing.js`

```js
// sticky nav
const nav = document.getElementById('nav');
addEventListener('scroll', () => nav.classList.toggle('is-stuck', scrollY > 80), { passive: true });

// scroll reveal
const io = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
}, { threshold: 0.2 });
document.querySelectorAll('[data-reveal], .roles, .voice').forEach(el => io.observe(el));

// hill parallax
const back = document.getElementById('hill-back');
const front = document.getElementById('hill-front');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduce && back) {
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = Math.min(scrollY, 900);
      back.style.transform  = `translateY(${y * 0.15}px)`;
      front.style.transform = `translateY(${y * 0.30}px)`;
      ticking = false;
    });
  }, { passive: true });
}

// voice-note waveform (shared helper)
export function buildWave(el, bars = 40, seed = 7) {
  let s = seed; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  el.innerHTML = '';
  for (let i = 0; i < bars; i++) {
    const h = 25 + Math.round((Math.sin(i * 0.55) * 0.5 + 0.5) * 45 + rnd() * 30); // 25–100 %
    const b = document.createElement('i'); b.style.height = h + '%'; el.appendChild(b);
  }
}

export function initPlayer(root) {
  const wave = root.querySelector('.voice-player__wave');
  const time = root.querySelector('.voice-player__time');
  const btn  = root.querySelector('.voice-player__play');
  const dur  = +root.dataset.duration || 14;
  buildWave(wave);
  const bars = [...wave.children];
  let t = 0, timer = null;
  const fmt = s => `0:${String(Math.round(s)).padStart(2,'0')}`;
  const render = () => {
    const n = Math.round((t / dur) * bars.length);
    bars.forEach((b, i) => b.classList.toggle('is-played', i < n));
    time.textContent = fmt(timer ? t : dur);
  };
  btn.addEventListener('click', () => {
    if (timer) { clearInterval(timer); timer = null; root.classList.remove('is-playing'); btn.setAttribute('aria-label','Play voice note'); return; }
    if (t >= dur) t = 0;
    root.classList.add('is-playing'); btn.setAttribute('aria-label','Pause voice note');
    timer = setInterval(() => { t += 0.1; if (t >= dur) { clearInterval(timer); timer = null; root.classList.remove('is-playing'); } render(); }, 100);
  });
  // landing demo state: ~20% played
  t = dur * 0.2; render();
}
document.querySelectorAll('.voice-player').forEach(initPlayer);
```

(Use `<script type="module">` for the `export`s, or drop the `export` keywords.)

### 15.2 `start.js`

```js
const radios = document.querySelectorAll('input[name="role"]');
const btn = document.querySelector('.continue');
const word = document.getElementById('roleWord');
const sub = document.getElementById('step2sub');
const label = { agency: 'agency', guide: 'guide', tourist: 'tourist' };
const target = { agency: 'agency.html', guide: 'guide.html', tourist: 'traveller.html' };
radios.forEach(r => r.addEventListener('change', () => {
  btn.disabled = false;
  word.textContent = label[r.value];
  sub.textContent = `As ${r.value === 'agency' ? 'an agency' : 'a ' + r.value}`;
  btn.onclick = () => location.href = target[r.value];
}));
```

### 15.3 `agency.js`

```js
import { TRIPS, DEPARTURES } from './data.js';
// greeting
const h = new Date().getHours();
document.getElementById('greet').textContent =
  `Good ${h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'}, Saffron Trails.`;
document.getElementById('today').textContent =
  new Date().toLocaleDateString('en-GB', { weekday:'long', day:'numeric', month:'long' });

// count-up
document.querySelectorAll('[data-count]').forEach(el => {
  const end = +el.dataset.count, t0 = performance.now(), d = 900;
  const step = now => { const p = Math.min((now - t0) / d, 1); el.firstChild.nodeValue = Math.round(end * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
});

// trips list + filter
const list = document.getElementById('trips');
const CHIP = { ok:'chip--ok', late:'chip--late', alert:'chip--alert', neutral:'chip--neutral' };
function render(filter = 'all') {
  list.innerHTML = TRIPS.filter(t => filter === 'all' || t.phase === filter).map(t => `
    <article class="trip">
      <span class="trip__code" style="--tile:${t.tile}">${t.code}</span>
      <div><strong class="title-sm">${t.name}</strong><div class="muted small">${t.route}</div>
        <div class="bar"><i style="--fill:${t.color}" data-w="${t.progress * 100}%"></i></div>
        <div class="muted small">${t.meta}</div></div>
      <div><span class="muted small">Guide</span><br><b>${t.guide ?? 'Not assigned'}</b></div>
      <div><span class="muted small">Group</span><br><b>${t.group}</b></div>
      <span class="chip ${CHIP[t.statusType]}">${t.status}</span>
    </article>`).join('');
  requestAnimationFrame(() => list.querySelectorAll('.bar i').forEach((b, i) => setTimeout(() => b.style.width = b.dataset.w, i * 80)));
}
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x === b));
  render(b.dataset.filter);
}));
render();
```

### 15.4 `guide.js`

```js
import { TRAVELLERS, SENT } from './data.js';
const list = document.getElementById('pax');
const countEl = document.getElementById('count');
const waitEl = document.getElementById('waiting');
const state = new Map(TRAVELLERS.map(t => [t.name, t.onBoard]));

function renderCount() {
  const on = [...state.values()].filter(Boolean).length;
  countEl.innerHTML = `${on}<small>/${state.size}</small>`;
  const missing = [...state].filter(([, v]) => !v).map(([n]) => n.split(' ')[0]);
  waitEl.textContent = missing.length ? `Still waiting for ${missing.join(', ')}.` : 'Everyone is on board.';
}
list.innerHTML = TRAVELLERS.map(t => `
  <li class="${t.onBoard ? '' : 'is-missing'}" data-name="${t.name}">
    <span class="avatar" style="background:${avatarBg(t.name)}">${initials(t.name)}</span>
    <span><b>${t.name}</b><br><small class="muted">Seat ${t.seat}${t.note ? ' · ' + t.note : ''}${t.onBoard ? '' : ' · not on board yet'}</small></span>
    <button class="check ${t.onBoard ? 'is-on' : ''}" aria-pressed="${t.onBoard}" aria-label="${t.name} on board">✓</button>
  </li>`).join('');
list.addEventListener('click', e => {
  const btn = e.target.closest('.check'); if (!btn) return;
  const li = btn.closest('li'); const n = li.dataset.name; const v = !state.get(n);
  state.set(n, v); btn.classList.toggle('is-on', v); btn.setAttribute('aria-pressed', v);
  li.classList.toggle('is-missing', !v); renderCount();
});
document.getElementById('newCount').onclick = () => { state.forEach((_, k) => state.set(k, false)); list.querySelectorAll('li').forEach(li => { li.classList.add('is-missing'); li.querySelector('.check').classList.remove('is-on'); }); renderCount(); };
renderCount();

// hold-to-talk (MediaRecorder; falls back to a fake 3s recording)
const mic = document.getElementById('mic');
let rec, chunks = [], t0;
async function start() {
  mic.classList.add('is-recording'); t0 = Date.now();
  try { const s = await navigator.mediaDevices.getUserMedia({ audio: true }); rec = new MediaRecorder(s); chunks = []; rec.ondataavailable = e => chunks.push(e.data); rec.start(); } catch { rec = null; }
}
function stop() {
  mic.classList.remove('is-recording');
  const secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
  rec?.stop(); rec?.stream.getTracks().forEach(t => t.stop());
  addSent({ time: new Date().toLocaleTimeString('en-IN', { hour:'numeric', minute:'2-digit' }), kind:'voice', dur:`0:${String(secs).padStart(2,'0')}`, heard:0, total:18, text:'(transcribing…)' });
}
mic.addEventListener('pointerdown', start);
['pointerup','pointerleave'].forEach(ev => mic.addEventListener(ev, () => mic.classList.contains('is-recording') && stop()));
mic.addEventListener('keydown', e => { if (e.code === 'Space' && !e.repeat) start(); });
mic.addEventListener('keyup',   e => { if (e.code === 'Space') stop(); });

// quick messages
document.querySelectorAll('.quick button').forEach(b => b.onclick = () =>
  addSent({ time: new Date().toLocaleTimeString('en-IN', { hour:'numeric', minute:'2-digit' }), kind:'text', heard:0, total:18, text:b.textContent }));

const sentEl = document.getElementById('sent');
function addSent(m) {
  sentEl.insertAdjacentHTML('afterbegin', `
    <article class="sent" data-reveal>
      <div class="sent__meta"><span>${m.time} · ${m.kind}${m.dur ? ' · ' + m.dur : ''}</span>
        <span class="sent__heard ${m.heard === m.total ? 'is-all' : ''}">Heard by ${m.heard} / ${m.total}</span></div>
      <p>${m.text}</p></article>`);
  requestAnimationFrame(() => sentEl.firstElementChild.classList.add('is-in'));
  // simulate receipts ticking up
  const el = sentEl.firstElementChild.querySelector('.sent__heard');
  let h = 0; const iv = setInterval(() => { h = Math.min(m.total - 1, h + 1 + Math.floor(Math.random() * 3)); el.textContent = `Heard by ${h} / ${m.total}`; if (h >= m.total - 1) clearInterval(iv); }, 700);
}
SENT.forEach(m => addSent(m)); // initial (render oldest first so newest ends on top)
```

### 15.5 `traveller.js`

```js
// countdown to 10:15
const target = new Date(); target.setHours(10, 15, 0, 0);
const mins = document.getElementById('mins');
const tick = () => { const m = Math.max(0, Math.round((target - Date.now()) / 60000)); mins.textContent = m > 90 || m === 0 ? '12' : m; };
tick(); setInterval(tick, 30000); // demo: falls back to 12 when out of range

// I'm on it
const onit = document.getElementById('onit');
onit.onclick = () => { onit.textContent = 'On my way ✓'; onit.classList.add('is-done'); onit.disabled = true; };

// voice player
document.querySelectorAll('.voice-player').forEach(initPlayer);
// "New" chip disappears once played
document.querySelector('.voice-player__play').addEventListener('click', () => document.querySelector('.chip--new')?.remove(), { once: true });
```

---

## 16. Demo data (JSON)

```js
// js/data.js
export const TRIPS = [
  { code:'B12', name:'Golden Triangle · Batch 12', route:'Delhi → Agra → Jaipur', progress:3/6, color:'#C65D3F', tile:'#F8DCD0', meta:'Day 3 of 6 · Amber Fort this morning', guide:'Arjun Rathore', group:'18 people', status:'On schedule', statusType:'ok', phase:'road' },
  { code:'DL',  name:'Rajasthan Desert Loop', route:'Jodhpur → Jaisalmer → Bikaner', progress:5/8, color:'#D99A39', tile:'#F6E6C4', meta:'Day 5 of 8 · Mehrangarh Fort', guide:'Kavya Shekhawat', group:'24 people', status:'25 min late', statusType:'late', phase:'road' },
  { code:'KB',  name:'Kerala Backwaters', route:'Kochi → Alleppey → Kumarakom', progress:2/5, color:'#2E8074', tile:'#CFE6E0', meta:'Day 2 of 5 · Houseboat check-in 12:00', guide:'Thomas Varghese', group:'14 people', status:'On schedule', statusType:'ok', phase:'road' },
  { code:'VG',  name:'Varanasi Ghats Weekend', route:'Assi Ghat → Sarnath', progress:0, color:'#9C93B8', tile:'#E6E3EC', meta:'Departs Fri, 4 Dec', guide:'Neha Mishra', group:'12 of 16', status:'Upcoming', statusType:'neutral', phase:'upcoming' },
  { code:'HS',  name:'Himachal Spring Drive', route:'Shimla → Manali', progress:0, color:'#7E9A8C', tile:'#DDE6E0', meta:'Departs Fri, 11 Dec', guide:null, group:'9 of 20', status:'Needs guide', statusType:'alert', phase:'upcoming' },
];

export const DEPARTURES = [
  { trip:'Varanasi Ghats Weekend', sub:'Varanasi · 3 days', departs:'Fri, 4 Dec', seats:'12 / 16', guide:'Neha Mishra', vehicle:'Tempo Traveller · UP65', status:'Ready' },
  { trip:'Golden Triangle · Batch 13', sub:'Delhi → Agra → Jaipur · 6 days', departs:'Mon, 7 Dec', seats:'16 / 18', guide:'Arjun Rathore', vehicle:'Mini coach · RJ14', status:'Ready' },
  { trip:'Himachal Spring Drive', sub:'Shimla → Manali · 7 days', departs:'Fri, 11 Dec', seats:'9 / 20', guide:null, vehicle:'Mini coach · HP01', status:'Needs guide' },
  { trip:'Goa Monsoon Slow Week', sub:'North Goa · 5 days', departs:'Sat, 19 Dec', seats:'6 / 14', guide:'Imran Shaikh', vehicle:'—', status:'Filling up' },
];

export const TRAVELLERS = [
  { name:'Meera Iyer', seat:'3A', onBoard:true },
  { name:'Rohan Mehta', seat:'3B', onBoard:false },
  { name:'Ananya Das', seat:'4A', onBoard:true },
  { name:'Vikram Sethi', seat:'1C', note:'wheelchair', onBoard:true },
  { name:'Priya Nair', seat:'4B', onBoard:true },
  { name:'Kabir Khanna', seat:'5A', onBoard:true },
  { name:'Sara Lindqvist', seat:'5B', onBoard:true },
  { name:'Tom Becker', seat:'6A', onBoard:true },
  { name:'Aditi Rao', seat:'6B', onBoard:true },
  { name:'Farhan Qureshi', seat:'7A', onBoard:true },
  { name:'Lakshmi Pillai', seat:'7B', onBoard:true },
  { name:'Jonas Meyer', seat:'8A', onBoard:true },
  { name:'Ishaan Gupta', seat:'8B', onBoard:true },
  { name:'Neelam Joshi', seat:'2A', onBoard:true },
  { name:'Dev Malhotra', seat:'2B', onBoard:true },
  { name:'Riya Sen', seat:'9A', onBoard:true },
  { name:'Hugo Martin', seat:'9B', onBoard:true },
  { name:'Zoya Ahmed', seat:'1A', onBoard:true }, // seat not visible in PDF — assumed
];

export const SENT = [ // oldest first
  { time:'7:42', kind:'voice', dur:'0:09', heard:18, total:18, text:'Good morning everyone. Water bottles and caps, it will be hot at the fort.' },
  { time:'9:10', kind:'voice', dur:'0:22', heard:18, total:18, text:'Elephant rides are not part of the plan — please walk up with me via the Suraj Pol ramp.' },
  { time:'10:02', kind:'voice', dur:'0:14', heard:17, total:18, text:'Bus leaves from Gate 2 at 10:15, not the main entrance. Look for the yellow flag.' },
];

export const STOPS = [
  { time:'8:00', title:'Amber Fort', sub:'Walked up via Suraj Pol', state:'done' },
  { time:'10:15', title:'Bus leaves · Gate 2', sub:'Look for the yellow flag', state:'now' },
  { time:'10:45', title:'Panna Meena ka Kund', sub:'Stepwell · 30 min', state:'next' },
  { time:'13:00', title:'Lunch · LMB, Johari Bazaar', sub:'Table for 19 booked', state:'next' },
  { time:'15:00', title:'City Palace', sub:'Udai Pol entrance', state:'next' },
  { time:'17:00', title:'Free time · Bapu Bazaar', sub:'Pickup 18:30 at Sanganeri Gate', state:'next' },
];
```

> Note: the guide's "sent" items use `addSent` which inserts at the top, so pass them oldest-first and the latest (10:02) ends up on top, like the PDF. In the demo, skip the "receipts ticking" simulation for these seeded items (pass a flag).

---

## 17. Responsive rules

| Breakpoint | Changes |
|---|---|
| ≥ 1200 | As designed |
| 1024–1199 | Landing grids keep 3 columns, gaps 20 px. Agency: board → `1fr 280px`. Guide: 3 columns shrink. |
| 768–1023 | Landing: `how__grid` and `roles__grid` → 2 columns (3rd card spans 2). Voice section stacks (card on top). Ticket stays side-by-side. Agency: sidebar collapses to 72 px icons; stats 2×2; right column moves below trips. Guide: headcount + speak side by side, stops below full width. |
| < 768 | Landing nav: links hidden behind a menu button (sheet). Hero H1 52 px; hero note hidden; scene height 340 px, bus scaled 0.7. All grids 1 column. Pin cards keep rotation but smaller (±0.8°). Ticket stacks vertically: perforation becomes horizontal (`border-left:0; border-top:2px dashed`), notches move left/right. Agency: sidebar becomes bottom tab bar; table becomes stacked cards. Guide: single column, order: Speak → Headcount → Stops. Start page: role cards stack; arches show only 3. |

```css
@media (max-width: 767px) {
  .nav__links { display:none; }
  .hero { min-height: 760px; }
  .hero__note { display:none; }
  .hero__scene { height: 340px; }
  .how__head { flex-direction:column; align-items:flex-start; }
  .how__grid, .roles__grid, .voice__grid, .roles-pick { grid-template-columns:1fr; }
  .ticket { grid-template-columns: 1fr; }
  .ticket__stub { border-left:0; border-top:2px dashed var(--forest-900); padding:28px; }
  .ticket__stub::before { top:-13px; left:-13px; } .ticket__stub::after { top:-13px; right:-13px; left:auto; bottom:auto; }
  .app { grid-template-columns: 1fr; }
  .stats { grid-template-columns: 1fr 1fr; }
  .board, .guide-grid { grid-template-columns: 1fr; }
}
```

---

## 18. Accessibility checklist

- Contrast: forest `#1F3A33` on cream `#F7F1E5` ≈ 11.8:1 ✓. Terracotta `#B5472F` on cream ≈ 5.0:1 ✓ (use for text). Don't put `#C65D3F` small text on blush (≈ 3.3:1); use `#B5472F`.
- Saffron `#D99A39` backgrounds need **forest text** (never white).
- Hero SVG: `role="img"` + `aria-label`; decorative SVGs `aria-hidden="true"`.
- Headcount checkboxes: real `<button aria-pressed>` with the person's name in `aria-label`.
- Hold-to-talk: also works with **Space** held on keyboard; announce "Recording…" via `aria-live="polite"`.
- Segmented control: `aria-pressed`; role cards are real radio inputs.
- All motion behind `prefers-reduced-motion` (§6.2); pause loops when the hero is off-screen (IntersectionObserver → toggle `animation-play-state`).
- Live "Heard by" counts: `aria-live="polite"` region.
- Tap targets ≥ 44 px on mobile.

---

## 19. Build checklist

- [ ] Fonts loaded (Bricolage Grotesque, Instrument Sans, Caveat)
- [ ] `tokens.css` + `base.css`
- [ ] Logo, buttons, chips, avatars, cards, voice player
- [ ] Landing: nav, hero copy, **hero SVG scene** (layers with ids), strip
- [ ] Landing: How it works (3 cards + icon SVGs + hard shadows)
- [ ] Landing: Three ways in (pinned rotated cards)
- [ ] Landing: Voice first (card + a/b/c handwritten list)
- [ ] Landing: CTA ticket (perforation + notches), footer
- [ ] All animations A1–A28 + reduced-motion fallback
- [ ] Start page: arches background, glass cards, stepper, role select → continue
- [ ] Agency dashboard: sidebar, stats (count-up), trips (filter + progress bars), live map, needs attention, departures table
- [ ] Guide console: top bar, headcount (toggle + count), mic hold-to-talk, quick messages, sent list with receipts, stops timeline, agency note
- [ ] Traveller app: NEXT UP card + van, voice note, later today, tab bar
- [ ] Responsive pass (1440 / 1024 / 768 / 390)
- [ ] Accessibility pass (§18)
- [ ] Cross-browser: Safari needs `-webkit-backdrop-filter`; test SVG `transform-box: fill-box` animations in Safari/Firefox
