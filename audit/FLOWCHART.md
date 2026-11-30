# Wisper — Complete App Flowcharts

Mermaid diagrams of the whole application. They render on GitHub and in most Markdown viewers.

---

## 1. System architecture

```mermaid
flowchart LR
  subgraph Client["Browser (static/, React 18 — no build step)"]
    UI["app.js dashboards<br/>Agency · Guide · Tourist"]
    SW["sw.js<br/>offline shell cache"]
    SPEECH["speech.js<br/>mic capture / WebAudio"]
    LEAF["Leaflet map<br/>(vendored)"]
  end

  subgraph Server["FastAPI (server.py)"]
    API["/api/* REST"]
    WS["/live WebSocket<br/>push 'update'"]
    SCHED["scheduler()<br/>every 15s: reminders"]
    ACCESS["access.py<br/>authenticate · allowed · visible"]
    PROV["providers.py<br/>Gemini · geocode · weather"]
    PUSH["push.py<br/>Web Push"]
  end

  DB[("PostgreSQL / SQLite<br/>trips · sessions · requests<br/>registrations · geocache")]
  GEM["Gemini API<br/>(+ fallback models)"]
  SARVAM["Sarvam STT/TTS"]
  OSM["OpenStreetMap<br/>Nominatim + tiles"]
  WX["Open-Meteo / Google"]

  UI <-->|Bearer token| API
  UI <-->|token| WS
  UI --> SW
  API --> ACCESS --> DB
  API --> PROV
  SCHED --> DB --> WS
  PROV --> GEM
  PROV --> SARVAM
  PROV --> OSM
  PROV --> WX
  LEAF --> OSM
  PUSH --> DB
```

---

## 2. Onboarding & authentication

```mermaid
flowchart TD
  Start([Open app]) --> Role{Choose role<br/>by voice or tap}
  Role -->|Agency| AK[Enter agency password<br/>or personal key]
  Role -->|Guide| GK[Enter guide invite code]
  Role -->|Tourist| TK[Enter trip joining code + name]

  AK --> AUTH[/POST /api/session/]
  GK --> AUTH
  TK --> AUTH

  AUTH --> RL{>20 fails/60s<br/>from this IP?}
  RL -->|yes| B429[429 Too many attempts]
  RL -->|no| V{Valid?}
  V -->|agency pwd / key| TOK[Issue 7-day token<br/>stored hashed]
  V -->|guide code matches trip| TOK
  V -->|tourist + code| AP{Trip approved?}
  AP -->|no| DENY[403 'opens after approval']
  AP -->|yes| JOIN[Add traveller · notify guide+agency] --> TOK
  V -->|no| FAIL[403 + record failure]
  TOK --> DASH([Dashboard])

  Role -. register .-> REG[/POST /api/register<br/>→ personal WSP- key/]
  REG --> AUTH
```

---

## 3. Trip approval workflow (the core business flow)

```mermaid
flowchart TD
  A1[Agency: create trip<br/>name + dates + destination] --> S1[[Status: Awaiting guide plan]]
  A1 --> A2[Agency: assign guide] -->|notify guide| G0
  S1 --> G0[Guide signs in]
  G0 --> G1[Guide: plan stops<br/>voice / agent / manual]
  G1 --> G2[Guide: submit_plan] --> S2[[Awaiting agency approval]]
  G2 -->|notify agency| A3
  A3{Agency reviews} -->|request_changes| S3[[Changes requested]]
  S3 -->|notify guide| G1
  A3 -->|approve_plan| S4[[Approved · trip Active]]
  S4 -->|issue tourist code<br/>notify guide+agency| T1[Tourist can now join]
  T1 --> T2[Tourist joins with code]

  classDef gate fill:#F7E3BE,stroke:#C0892F;
  class S1,S2,S3,S4 gate;
```

Server guards: tourists are refused until `approval == Approved`; a guide cannot `approve_plan`; only the owning agency can; empty plans are rejected.

---

## 4. Delay / change broadcast ("we are 15 minutes late")

```mermaid
sequenceDiagram
  participant Gui as Guide
  participant Srv as Server
  participant DB as Data store
  participant Tou as Tourist(s)
  Gui->>Srv: say "delay 15 minutes" (voice→agent, confirm)
  Srv->>Srv: role check + validate 1..1440
  Srv->>DB: shift every upcoming stop +15m<br/>recompute reminders · log update · notify agency
  Srv-->>Gui: updated trip
  DB-->>Tou: WebSocket "update"
  Tou->>Srv: GET /api/trips
  Srv-->>Tou: localized update (own language)<br/>+ refreshed reminders
```

---

## 5. Help-alert flow (tourist → guide + agency)

```mermaid
flowchart TD
  H1[Tourist: 'I need help …'<br/>voice or Help button] --> H2{Share location?}
  H2 -->|opt-in| H3[include coordinates]
  H2 -->|no| H4[message only]
  H3 --> POST[/POST /api/action op=help/]
  H4 --> POST
  POST --> N1[notify GUIDE: text + location]
  POST --> N2[notify AGENCY: text only<br/>location stripped in visible]
  N1 --> GV[Guide: banner + bell + map pin<br/>call / locate / resolve]
  N2 --> AV[Agency: banner + bell]
  GV -->|resolve| R[notify tourist 'resolved'<br/>drop location]
```

---

## 6. Translated live call (guide ↔ tourist)

```mermaid
sequenceDiagram
  participant T as Tourist (Hindi)
  participant S as Server
  participant G as Guide (English)
  T->>S: op=call → ringing (notify guide)
  G->>S: op=answer (language=en)
  Note over S: call status = active
  T->>S: /api/call-say "मैं खो गई हूँ" (hi)
  S->>S: translate hi→en (Gemini)<br/>append turn · broadcast
  S-->>G: hears "I am lost" (English)
  G->>S: /api/call-say "Stay there" (en)
  S->>S: translate en→hi
  S-->>T: hears "वहीं रुको" (Hindi)
  Note over S: calls invisible to agency;<br/>only the 2 participants can speak/see
  T->>S: op=hangup → ended
```

---

## 7. Voice → agent pipeline (how speech becomes on-screen action)

```mermaid
flowchart TD
  V1[Speak / type] --> V2[STT: Sarvam or Gemini<br/>→ transcript]
  V2 --> V3{Local intent?<br/>navigate / call / confirm}
  V3 -->|calendar/tab/call| DO1[Act immediately on screen]
  V3 -->|otherwise| V4[/POST /api/assistant<br/>trip facts + role + history/]
  V4 --> V5[Gemini returns<br/>reply + operations JSON<br/>constrained by schema]
  V5 --> V6[clean_operations:<br/>keep only this role's allowed ops]
  V6 --> V7{Mutating?}
  V7 -->|navigation only| DO1
  V7 -->|changes data| V8[Show plan card:<br/>'Wisper will …']
  V8 --> V9{User confirms?}
  V9 -->|Confirm / 'yes'| V10[Run each step via /api/action<br/>server re-authorizes every step]
  V9 -->|Cancel| X[Discard]
  V10 --> V11[TTS reply + UI + WebSocket to others]
```

---

## 8. Role → capability map

```mermaid
flowchart LR
  subgraph Agency
    a1[create trip] --- a2[assign guide]
    a3[approve_plan / request_changes] --- a4[set status · rename]
    a5[view all agency trips + alerts]
  end
  subgraph Guide
    g1[plan / add stops] --- g2[submit_plan]
    g3[delay · announce] --- g4[resolve alert]
    g5[call a traveller] --- g6[set language]
  end
  subgraph Tourist
    t1[join approved trip] --- t2[raise alert]
    t3[call guide] --- t4[ask questions / translate]
    t5[feedback · attendance] --- t6[set language]
  end
  Agency -. notifications .-> Guide
  Guide -. announcements/alerts .-> Tourist
  Tourist -. alerts/calls .-> Guide
  Tourist -. alerts .-> Agency
```
