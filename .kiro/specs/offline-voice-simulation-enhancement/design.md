# Design Document — Offline Voice Simulation Enhancement

## Overview

This design integrates three pillars — offline-first, voice+visuals, and simulation depth — as load-bearing architecture rather than optional layers. Every component change either serves one of these pillars directly or enables another component that does.

**Design philosophy**: The app must be fully playable on a ₹6,000 Android phone with 2G connectivity after the first load. Voice is the primary I/O channel, not an accessibility add-on. Financial decisions carry real simulated weight across the entire session.

**Key constraints driving every decision**:
- No new state management libraries — all new state goes into the existing Zustand store
- No new CSS files — all new styles go into `index.css`
- No new heavy dependencies — Web Audio API and IndexedDB are browser-native
- Offline bundle generated at build time by a Vite plugin, not fetched from a server
- Sarvam TTS is the primary voice provider; Web Speech API is the always-available fallback


## System Architecture

```mermaid
graph TD
    subgraph Browser
        App[App.jsx<br/>online/offline detection]
        SW[sw.js<br/>Service Worker]
        IDB[IndexedDB<br/>tya-sync-queue]
        Store[gameStore.js<br/>Zustand + persist]
        VE[Voice Engine<br/>sarvam.js]
        AA[Ambient Audio<br/>Web Audio API]
        CV[Consequence Visualiser<br/>SVG meters]
        Sim[Simulation.jsx]
        MM[MoneyMountain.jsx]
        Arena[FinanceArena.jsx]
        OB[/offline-bundle.json/]
    end

    subgraph External
        SarvamAPI[api.sarvam.ai<br/>TTS + Translate]
        Backend[backend:4000<br/>progress sync]
    end

    App -->|registers| SW
    SW -->|pre-caches| OB
    SW -->|cache-first /assets/| Browser
    SW -->|503 JSON offline| App

    App -->|reads/writes| Store
    App -->|queues events| IDB
    App -->|online event → replay| Backend

    Sim -->|speak scenario| VE
    Sim -->|play chime/buzz| AA
    Sim -->|animate meters| CV
    Sim -->|update lifeSavings/debtBalance| Store

    MM -->|accuracy-driven weather| Store
    MM -->|speak question| VE
    Arena -->|speak question| VE

    VE -->|Sarvam key present + online| SarvamAPI
    VE -->|fallback| WebSpeechAPI[Web Speech API]
```


## Service Worker Design

### Cache Strategy

The existing `sw.js` uses `tya-v4` as the cache key. This design bumps it to `tya-v5` and adds the offline bundle to the precache list.

**Cache-first for `/assets/`** — already implemented, unchanged.

**Offline bundle precache** — added to `PRECACHE` array: `'/offline-bundle.json'`. If the fetch fails during install, the SW logs the error and continues (R1.7 — app shell still installs).

**API offline fallback** — when a fetch targets port 4000 or 8001 and the network is unavailable, the SW returns:
```
HTTP 503
Content-Type: application/json
{"offline": true}
```

**`X-TYA-Source` header** — all responses served from cache have `X-TYA-Source: cache` injected via a `Response` clone with modified headers. The Intel dashboard reads this header to show "Loaded from offline cache" in diagnostics.

### Bundle Structure

`/offline-bundle.json` is generated at build time by a Vite plugin (`vite-plugin-offline-bundle`). It contains:

```json
{
  "version": "1.0.0",
  "checksum": "<sha256-hex>",
  "scenarios": { /* SCENARIOS object from Simulation.jsx */ },
  "arenaQuestions": [ /* ARENA_QUESTIONS array */ ],
  "mountainLevels": [ /* MOUNTAIN_LEVELS array */ ],
  "weatherEvents": [ /* WEATHER_EVENTS array with triggerCondition field */ ],
  "strings": { "en": {}, "hi": {} }
}
```

The `checksum` field is the SHA-256 hex digest of the JSON string with the `checksum` field set to `""` (empty string placeholder). This allows deterministic verification.

### Version/Checksum Flow

```
App loads → fetch /offline-bundle.json from cache
→ recompute SHA-256 of content (checksum field set to "")
→ compare to stored checksum
→ MATCH: use bundle
→ MISMATCH: log warning, fetch fresh from network, re-cache
→ NETWORK UNAVAILABLE + MISMATCH: fall back to hardcoded SCENARIOS constants
```


## IndexedDB Sync Queue Design

### Schema

Database name: `tya-sync-queue`
Object store: `events`
Key path: `id` (auto-increment)

```
events store:
  id          — auto-increment integer (primary key)
  type        — string: "quest_progress" | "arena_result" | "mountain_coins"
  questId     — string (nullable)
  timestamp   — ISO 8601 string
  savings_delta — integer (nullable)
  status      — "pending" | "failed"
  retries     — integer (default 0)
```

### Event Types

- `quest_progress` — written when a scenario is completed offline
- `arena_result` — written when an Arena game ends offline
- `mountain_coins` — written when coins are earned offline

### 500-Event Cap

Before every `add()` call, the queue checks `count()`. If count >= 500, it deletes the record with the lowest `id` (oldest) before inserting the new one. This is a single IDB transaction to avoid race conditions.

### Retry Logic

On `online` event:
1. Read all events with `status: "pending"` ordered by `timestamp` ascending
2. For each event: POST to `/api/sync` with the event payload
3. On HTTP 2xx: delete the event from IDB
4. On failure: increment `retries`; if `retries >= 3`, set `status: "failed"` and stop retrying

The retry loop is sequential (not parallel) to preserve chronological order.


## Voice Engine Design

### speak() Flow

The existing `speak(text, lang)` function in `sarvam.js` is extended with:

1. **stopSpeaking()** — exported function that calls `window.speechSynthesis.cancel()` and aborts any in-flight Sarvam Audio element. A module-level `currentAudio` ref holds the active `Audio` object so it can be `.pause()`-d and nulled.

2. **AUTO-PLAY toggle** — `voiceAutoPlay` boolean in the Zustand store (default `true`). Components check this before calling `speak()` for auto-speak. Manual LISTEN button presses always call `speak()` regardless.

3. **8-second Sarvam timeout** — already implemented via `abortAfter(8000)` for TTS (currently 20s). Reduced to 8s per R3.5.

4. **Language routing** — unchanged: if `lang === 'hi-IN'` and text is not Devanagari, translate first then TTS. If Sarvam unavailable, Web Speech with `en-IN` for Latin text, `hi-IN` for Devanagari.

### STT Session

New exported function `startSTT(lang, onResult, onTimeout)`:

```
startSTT(lang, onResult, onTimeout):
  1. Create SpeechRecognition instance (webkit prefix fallback)
  2. Set lang, interimResults: false, maxAlternatives: 1
  3. Start recognition
  4. Set 5-second timeout → call onTimeout() if no result
  5. On result: normalise transcript → map to option index → call onResult(index)
  6. On error: call onTimeout()
```

**Transcript normalisation** (case-insensitive, trimmed):
- "a" | "option a" | "पहला" | "एक" → index 0
- "b" | "option b" | "दूसरा" | "दो" → index 1
- "c" | "option c" | "तीसरा" | "तीन" → index 2
- anything else → onTimeout() (unrecognised)

### AUTO-PLAY Sequence in Simulation

```
Scenario loads
→ if voiceAutoPlay: speak(title + ". " + description)
→ after speak resolves: speak("Option A: " + optA + ". Option B: " + optB + ". Option C: " + optC)

Player taps option (or STT selects option)
→ stopSpeaking()
→ playAmbientChime(correct/wrong)
→ speak(consequence.message + ". " + consequence.debrief)
```


## Ambient Audio Design

### AudioContext Initialisation

A module-level `audioCtx` variable is initialised to `null`. On the first user gesture (any `click` or `touchstart` on `document`), `audioCtx = new AudioContext()` is called once. Subsequent calls reuse the same context. This satisfies Chrome's autoplay policy on Android.

### Tone Specifications

All tones are synthesised via Web Audio API — no audio files needed.

| Tone | Frequency | Waveform | Duration | Trigger |
|------|-----------|----------|----------|---------|
| Correct chime | 440 Hz | sine | 0.3s | Correct answer in any mode |
| Wrong buzz | 180 Hz | sawtooth | 0.4s | Wrong answer in any mode |
| Fanfare | 523 Hz → 659 Hz → 784 Hz | sine | 0.2s each | Quest complete / level up |

### playAmbientTone(type) function

```
playAmbientTone(type):
  if audioCtx is null: return (gesture not yet received)
  create OscillatorNode + GainNode
  set frequency, type (waveform)
  ramp gain 0 → 0.3 over 10ms, then 0.3 → 0 over (duration - 10ms)
  connect oscillator → gain → audioCtx.destination
  start(), stop(audioCtx.currentTime + duration)
```

For the fanfare, three oscillators are chained with `start` offsets of 0, 0.2, and 0.4 seconds.

### Sequencing with TTS

When `voiceAutoPlay` is on and a consequence is shown:
1. `playAmbientTone('correct' | 'wrong')` — fires immediately (< 100ms)
2. After tone duration completes: `speak(consequence.message + debrief)`

This prevents audio overlap (R5.6).


## Consequence Visualiser Design

### SVG Meter Specs

Three meters rendered as inline SVG inside the consequence panel in `Simulation.jsx`:

| Meter | Colour | Range | Maps to |
|-------|--------|-------|---------|
| Savings Bar | `#00ff88` (green) | 0 – ₹50,000 | `lifeSavings` |
| Debt Bar | `#ff3333` (red) | 0 – ₹50,000 | `debtBalance` |
| Portfolio Bar | `#4a9aff` (blue) | 0 – ₹1,00,000 | cumulative positive `savings_delta` |

Each meter is a `<rect>` background + `<rect>` fill with `width` driven by a CSS transition (`transition: width 800ms ease-out`). A `<text>` element shows the numeric value, updated via a `requestAnimationFrame` counter loop during the 800ms animation.

### Before/After Snapshot

When a consequence is revealed:
1. Capture `beforeSavings`, `beforeDebt`, `beforePortfolio` from store state
2. Apply the delta to store
3. Render: `[grey before value] → [coloured after value]` side by side above each meter

### Critical Overlay

When `lifeSavings <= 0` after a delta: render a full-width red-bordered panel with text "CRITICAL — EMERGENCY FUND DEPLETED" using the existing `wz-flash` animation class.

When `Financial_Health` drops below 30% of max (i.e., `lifeSavings < 5000` with max 50000 = 10%... using the HealthBar's 30% threshold): trigger a `wz-flash` screen-edge pulse by briefly adding the `wz-shaking` class to the arena wrapper div.

### Integration with Simulation.jsx

The `ConsequenceVisualiser` component replaces the current text-only consequence `<div>` in the `outcome` render block. It receives:
- `beforeSavings`, `afterSavings`
- `beforeDebt`, `afterDebt`
- `beforePortfolio`, `afterPortfolio`
- `savingsDelta` (for direction of animation)


## Persistent State Schema Changes

### New Fields in gameStore.js

```js
// Financial life state
lifeSavings: 10000,       // integer, floor 0
debtBalance: 0,           // integer, floor 0
portfolioValue: 0,        // integer, cumulative positive savings_delta

// Voice preference
voiceAutoPlay: true,      // boolean, persists across sessions
```

### New Actions

```js
updateLifeSavings: (delta) => set(s => ({
  lifeSavings: Math.max(0, s.lifeSavings + delta),
  portfolioValue: delta > 0 ? s.portfolioValue + delta : s.portfolioValue,
})),

updateDebtBalance: (delta) => set(s => ({
  debtBalance: Math.max(0, s.debtBalance + delta),
})),

resetLifeState: () => set({
  lifeSavings: 10000,
  debtBalance: 0,
  portfolioValue: 0,
}),

setVoiceAutoPlay: (val) => set({ voiceAutoPlay: val }),
```

### Scenario Consequence Schema Extension

Each consequence object in `SCENARIOS` gains an optional `debt_delta` field (integer, default 0). Existing consequences without this field are treated as `debt_delta: 0`. This is backward-compatible — no existing scenario data needs to change unless debt mechanics are desired.

### LOW SAVINGS Warning

In `Simulation.jsx`, before rendering the scenario description, check:
```js
if (lifeSavings < 5000) {
  prepend: "⚠ LOW SAVINGS — You have ₹{lifeSavings} left. Choose carefully."
}
```

### DEBT ALERT Banner

In `Simulation.jsx`, if `debtBalance > 20000`, render a persistent amber banner at the top of every scenario:
```
DEBT ALERT: ₹{debtBalance} IN DEBT
```


## Weather Event Accuracy Trigger Design

### Accuracy Band Logic

After a player completes all questions in a MoneyMountain level, compute:
```
accuracy = correctAnswers / totalQuestionsInLevel
```

Select a weather event based on `triggerCondition`:
- `accuracy < 0.5` → pick from events with `triggerCondition: "low_accuracy"` (negative events: market crash, medical bill)
- `accuracy >= 0.5 && accuracy < 1.0` → pick from events with `triggerCondition: "medium_accuracy"` (neutral: inflation notice)
- `accuracy === 1.0` → pick from events with `triggerCondition: "high_accuracy"` (positive: bonus income, tax refund)

If all events of the matching type have already been resolved (`weatherSurvived` contains their IDs), no event is triggered (R8.6).

### triggerCondition Field on WEATHER_EVENTS

Each event in `mountainData.js` gains a `triggerCondition` field:

| Event | triggerCondition |
|-------|-----------------|
| MARKET CRASH | `"low_accuracy"` |
| UNEXPECTED MEDICAL BILL | `"low_accuracy"` |
| INFLATION SURGE | `"medium_accuracy"` |
| LIFESTYLE INFLATION | `"medium_accuracy"` |
| GET-RICH-QUICK SCHEME | `"low_accuracy"` |

Two new positive events are added:
- `BONUS INCOME` — `triggerCondition: "high_accuracy"`, `coinDelta: +25`, description: "Your employer gave a performance bonus for your financial discipline."
- `TAX REFUND` — `triggerCondition: "high_accuracy"`, `coinDelta: +20`, description: "Your ITR was filed correctly. Tax refund credited."

### FINANCIAL FORECAST Panel

In the MoneyMountain map view, a "FINANCIAL FORECAST" panel shows:
- Current accuracy trend (last completed level's accuracy)
- Next likely event type: "⛈ STORM LIKELY" (low), "🌤 NEUTRAL AHEAD" (medium), "☀ BONUS INCOMING" (high)
- This is purely display — it reads `mountainAnswered` to compute the last level's accuracy

### Voice Integration

When a weather event triggers, `speak(event.title + ". " + event.description)` is called before the options are shown (R8.3). This uses the same `voiceAutoPlay` check — if auto-play is off, the event description is shown silently.


## Offline Bundle Design

### JSON Structure

```json
{
  "version": "1.0.0",
  "checksum": "abc123...",
  "generatedAt": "2025-01-01T00:00:00Z",
  "scenarios": {
    "BUDGET": [...],
    "CREDIT": [...],
    "SCAM": [...],
    "CRYPTO": [...],
    "INVEST": [...],
    "RETIRE": [...]
  },
  "arenaQuestions": [...],
  "mountainLevels": [...],
  "weatherEvents": [...],
  "strings": {
    "en": { /* STRINGS.en */ },
    "hi": { /* STRINGS.hi */ }
  }
}
```

### Build-Time Generation

A Vite plugin `vite-plugin-offline-bundle` (a single file `client/scripts/offline-bundle-plugin.js`) runs during the `generateBundle` hook:

1. Import `SCENARIOS`, `ARENA_QUESTIONS`, `MOUNTAIN_LEVELS`, `WEATHER_EVENTS`, `STRINGS` from source
2. Assemble the bundle object with `checksum: ""`
3. Compute SHA-256 of `JSON.stringify(bundle)` using Node's `crypto.createHash('sha256')`
4. Set `bundle.checksum = hash`
5. Write `client/public/offline-bundle.json`

The plugin runs only during `build`, not `dev`. In dev, the app falls back to the in-memory constants.

### Checksum Verification in App

A utility `verifyOfflineBundle(bundle)` in a new `client/src/offlineBundle.js` module:

```js
async function verifyOfflineBundle(bundle) {
  const { checksum, ...rest } = bundle
  const withEmpty = JSON.stringify({ ...rest, checksum: "" })
  const hashBuffer = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(withEmpty))
  const computed = Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, '0')).join('')
  return computed === checksum
}
```

`crypto.subtle` is available in all modern browsers and in service workers.


## UX Copy & Content

### 1. Hero Headline + Subhead

**Headline:**
```
THE YOUNG ADULT
```

**Subhead:**
```
MISSION BRIEFING: Real financial decisions. Real consequences. Works anywhere — even offline.
```

Design intent: terminal/mission-briefing tone. No marketing language. The subhead communicates all three pillars in one line.

---

### 2. Three Feature Cards (Onboarding Welcome Screen)

**Card 1 — Simulation-First:**
```
DECISION ENGINE
Make real financial calls. Every choice has a consequence that follows you.
```

**Card 2 — Behavioural AI:**
```
ADAPTIVE SCENARIOS
Your track and past decisions shape what comes next. No two missions are the same.
```

**Card 3 — Offline & Voice-First:**
```
WORKS ANYWHERE
Full offline play after first load. Scenarios speak to you — no screen required.
```

---

### 3. Onboarding Microcopy — Debt-Shock Simulation Entry (YOUNG ADULT + Debt focus)

**Track selection confirmation:**
```
YOUNG ADULT TRACK CONFIRMED
First job. First salary. First debt trap. Your scenarios start here.
```

**Focus area selection copy (when Debt is selected):**
```
DEBT FOCUS SELECTED
You'll face EMI traps, credit card spirals, and loan sharks. Learn to fight back.
```

**Goal input placeholder:**
```
e.g. Get out of ₹50,000 credit card debt in 6 months
```

**Goal input hint:**
```
This becomes your mission objective. Be specific — it makes the simulation hit harder.
```

**Launch button copy:**
```
🚀 ENTER THE DEBT ZONE
```

**First scenario entry copy (moment they enter their first debt scenario):**
```
MISSION BRIEFING — DEBT ZONE
You have ₹10,000 in savings and ₹0 in debt. That's about to change.
Your decisions in the next 3 scenarios will follow you for the rest of this session.
Choose carefully.
```

---

### 4. Scam Scenario Prompts

#### Scenario: WhatsApp Job Offer Scam

```js
{
  id: 'sc-scam-03',
  level: 2,
  module: 'SCAM',
  title: 'WhatsApp Job Offer',
  description: 'A WhatsApp message from an unknown number: "Work from home — ₹800 per task, 5 tasks/day. No experience needed. Pay ₹1,500 registration fee to start." The profile photo shows a corporate office. What do you do?',
  options: [
    { id: 'A', text: 'Pay ₹1,500 — ₹4,000/day is worth the risk' },
    { id: 'B', text: 'Ask for the company name and verify on MCA website first' },
    { id: 'C', text: 'Block and report — legitimate jobs never charge a registration fee' },
  ],
  consequences: {
    A: {
      message: 'You paid ₹1,500. The "tasks" never arrived. The number is now unreachable.',
      savings_delta: -1500,
      debrief: 'Advance-fee job scams are the #1 WhatsApp fraud in India. Legitimate employers pay you — they never charge you. Report to cybercrime.gov.in.',
    },
    B: {
      message: 'Smart instinct. The company name is fake — no MCA registration found. You avoided the trap.',
      savings_delta: 0,
      debrief: 'Always verify: search the company on mca.gov.in. Real companies have CIN numbers. No registration = no legitimacy.',
    },
    C: {
      message: 'Correct. No legitimate job requires a registration fee. You protected yourself and your contacts.',
      savings_delta: 0,
      debrief: 'Rule: if a job offer asks for money upfront, it is a scam. Always. Share this with family members who may be targeted.',
    },
  },
}
```

#### Scenario: Fake Instant Loan App

```js
{
  id: 'sc-scam-04',
  level: 2,
  module: 'SCAM',
  title: 'Instant Loan App Trap',
  description: 'A Play Store app promises ₹10,000 instant loan, no documents, approved in 2 minutes. You need ₹8,000 urgently. The app asks for camera, contacts, and gallery permissions. What do you do?',
  options: [
    { id: 'A', text: 'Install and apply — you need the money now' },
    { id: 'B', text: 'Check if the app is RBI-registered before installing' },
    { id: 'C', text: 'Avoid it — no-document loans with full phone access are a data extortion trap' },
  ],
  consequences: {
    A: {
      message: 'Loan approved. But the app harvested your contacts. When you miss a payment, they call your family and employer with fake "fraud" messages.',
      savings_delta: -2000,
      debrief: 'Predatory loan apps use contact harvesting for harassment. RBI has banned hundreds. Check the RBI approved NBFC list at rbi.org.in before any loan app.',
    },
    B: {
      message: 'Good instinct. The app is not on the RBI-approved NBFC list. You avoided a data extortion trap.',
      savings_delta: 0,
      debrief: 'Legitimate digital lenders are registered with RBI. Check: rbi.org.in → NBFC list. If not listed, do not install.',
    },
    C: {
      message: 'Correct. Full phone permissions + instant approval = data harvesting for blackmail. Explore PM SVANidhi or a bank emergency loan instead.',
      savings_delta: 0,
      debrief: 'Alternatives: PM SVANidhi (street vendors), Jan Dhan overdraft (₹10,000 limit), or a credit union. Never trade your contacts list for a loan.',
    },
  },
}
```

#### Scenario: Social Media Influencer Investment Scam

```js
{
  id: 'sc-scam-05',
  level: 2,
  module: 'SCAM',
  title: 'Influencer Investment Scheme',
  description: 'A verified Instagram influencer (2M followers) posts: "I turned ₹20,000 into ₹2 lakh in 3 months using this trading platform. DM me for the link." Your friend already joined and shows you a screenshot of ₹45,000 profit. What do you do?',
  options: [
    { id: 'A', text: 'DM the influencer and invest ₹20,000 — friend proof + verified account' },
    { id: 'B', text: 'Invest a small ₹2,000 test amount first' },
    { id: 'C', text: 'Report the post — verified accounts get hacked, screenshots are faked, and 10x in 3 months is impossible' },
  ],
  consequences: {
    A: {
      message: 'The account was hacked. The platform is fake. ₹20,000 gone. Your friend\'s screenshot was AI-generated.',
      savings_delta: -20000,
      debrief: 'Verified accounts are regularly hacked for scam campaigns. 10x returns in 3 months = 4,000% annual return. Impossible. SEBI-registered platforms never use DMs to recruit.',
    },
    B: {
      message: 'The ₹2,000 "profit" appears in 2 days — bait to get you to invest more. The platform disappears after you deposit ₹20,000.',
      savings_delta: -2000,
      debrief: 'Small wins are the hook. Ponzi schemes always let early investors withdraw to build trust. Never invest more after an initial win from an unverified source.',
    },
    C: {
      message: 'Correct. You reported it and protected your followers too. The account was restored to its owner within 48 hours.',
      savings_delta: 0,
      debrief: 'Red flags: DM-only recruitment, screenshots as proof, unregistered platform, celebrity/influencer endorsement. Check SEBI\'s investor education portal: investor.sebi.gov.in.',
    },
  },
}
```

---

### 5. Voice Prompts

#### Starting a Simulation (auto-speak on scenario load)

```
"New scenario: {scenarioTitle}. {scenarioDescription}. 
Your options are: Option A — {optionA}. Option B — {optionB}. Option C — {optionC}. 
Tap your choice or say A, B, or C."
```

#### Reading Results Aloud (after option selected)

```
"{consequenceMessage}. {debriefText}"
```

#### STT Invite Prompt (spoken before mic activates)

```
"Speak your answer now. Say A, B, or C."
```

#### Offline Mode Announcement (spoken on load when offline detected)

```
"Offline mode active. All scenarios and quests are available. Voice requires a connection — using device speech."
```

---

### 6. Accessibility Copy

**Alt text for hero image / app icon (PWA manifest + onboarding):**
```
The Young Adult AI Finance Simulator — a terminal-style financial decision game for young Indians
```

**ARIA labels for primary simulator controls:**

| Element | ARIA label |
|---------|-----------|
| Scenario description container | `"Scenario description: {scenarioTitle}"` |
| Options list | `"Answer options — choose one"` |
| Option A button | `"Option A: {optionAText}"` |
| Option B button | `"Option B: {optionBText}"` |
| Option C button | `"Option C: {optionCText}"` |
| Microphone button | `"Speak your answer — tap to activate voice input"` |
| AUTO-PLAY toggle (on) | `"Auto-play voice on — tap to turn off"` |
| AUTO-PLAY toggle (off) | `"Auto-play voice off — tap to turn on"` |
| LISTEN button | `"Listen to scenario — tap to hear this scenario read aloud"` |
| Financial Health bar | `"Financial health: {label}, {value} rupees"` |
| Savings meter | `"Savings meter: {beforeValue} rupees before, {afterValue} rupees after decision"` |
| Debt meter | `"Debt meter: {beforeValue} rupees before, {afterValue} rupees after decision"` |
| Portfolio meter | `"Portfolio meter: {beforeValue} rupees before, {afterValue} rupees after decision"` |


## Component Change Summary

| File | Changes |
|------|---------|
| `client/public/sw.js` | Bump cache to `tya-v5`; add `/offline-bundle.json` to PRECACHE; add 503 JSON response for offline API calls; inject `X-TYA-Source: cache` header on cached responses |
| `client/src/sarvam.js` | Add `stopSpeaking()` export; add `startSTT(lang, onResult, onTimeout)` export; reduce TTS timeout to 8s; add module-level `currentAudio` ref |
| `client/src/store/gameStore.js` | Add `lifeSavings`, `debtBalance`, `portfolioValue`, `voiceAutoPlay` fields; add `updateLifeSavings`, `updateDebtBalance`, `resetLifeState`, `setVoiceAutoPlay` actions |
| `client/src/components/Simulation.jsx` | Add AUTO-PLAY toggle; add auto-speak on scenario load; add STT mic button; add ConsequenceVisualiser component; add LOW SAVINGS warning; add DEBT ALERT banner; write to IndexedDB queue on offline progress; call `updateLifeSavings` and `updateDebtBalance` on consequence |
| `client/src/components/MoneyMountain.jsx` | Replace random weather trigger with accuracy-band trigger; add `triggerCondition` lookup; add FINANCIAL FORECAST panel; add auto-speak for questions and weather events; animate coin delta on weather resolve |
| `client/src/components/FinanceArena.jsx` | Add auto-speak for questions and explain text; read `voiceAutoPlay` from store |
| `client/src/data/mountainData.js` | Add `triggerCondition` field to all WEATHER_EVENTS; add two new positive events (BONUS INCOME, TAX REFUND) |
| `client/src/components/Onboarding.jsx` | Add three feature cards to welcome step; update hero copy |
| `client/src/components/FinanceDashboard.jsx` | Add feature availability matrix (offline/online badges per mode); add diagnostics panel showing `X-TYA-Source` header; add "New Game" button that calls `resetLifeState()` |
| `client/src/App.jsx` | Add IndexedDB queue initialisation on mount; add `online` event listener for queue replay; add back-online toast; update offline banner text |
| `client/src/index.css` | Add styles for: ConsequenceVisualiser meters, STT listening indicator, DEBT ALERT banner, LOW SAVINGS warning, FINANCIAL FORECAST panel, back-online toast, feature availability matrix |
| `client/vite.config.js` | Add `vite-plugin-offline-bundle` plugin import |
| `client/scripts/offline-bundle-plugin.js` | New file: Vite plugin that generates `/offline-bundle.json` at build time with version + SHA-256 checksum |
| `client/src/offlineBundle.js` | New file: `loadOfflineBundle()` and `verifyOfflineBundle()` utilities |


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

---

### Property 1: Financial State Floor Invariant

*For any* sequence of scenario decisions with arbitrary `savings_delta` and `debt_delta` values (positive, negative, or zero), neither `lifeSavings` nor `debtBalance` in the Zustand store shall ever fall below 0.

**Validates: Requirements 7.2, 7.6**

---

### Property 2: Offline Bundle Round-Trip

*For any* valid `OfflineBundle` object, serialising it to JSON and parsing it back shall produce an object with identical `version`, `checksum`, and identical counts of scenarios per module, arena questions, mountain levels, and weather events.

**Validates: Requirements 11.4**

---

### Property 3: IndexedDB Queue Bounded Size

*For any* sequence of offline progress events inserted into the `tya-sync-queue`, the total count of events in the store shall never exceed 500, and the event with the lowest `id` (oldest) shall be the one discarded when the limit is reached.

**Validates: Requirements 2.6**

---

### Property 4: STT Transcript-to-Option Mapping

*For any* STT transcript string that contains a recognised answer keyword (any case-insensitive variant of "A", "option A", "पहला", "एक", "B", "option B", "दूसरा", "दो", "C", "option C", "तीसरा", "तीन"), the `startSTT` function shall map it to the correct option index (0, 1, or 2 respectively), and for any transcript that contains none of these keywords, the function shall invoke the `onTimeout` callback and leave the scenario state unchanged.

**Validates: Requirements 4.3, 4.4, 4.5, 4.6**

---

### Property 5: Accuracy-Driven Weather Event Selection

*For any* completed MoneyMountain level with a computed accuracy value, the selected weather event's `triggerCondition` shall match the accuracy band (`"low_accuracy"` for accuracy < 0.5, `"medium_accuracy"` for 0.5 ≤ accuracy < 1.0, `"high_accuracy"` for accuracy = 1.0), and if all events of the matching type have already been resolved, no event shall be triggered.

**Validates: Requirements 8.1, 8.6**

---

### Property 6: Voice Auto-Play Consistency Across Game Modes

*For any* question or scenario load event in Simulation, FinanceArena, or MoneyMountain, when `voiceAutoPlay` is `true` in the store, the `speak()` function shall be called with the question or scenario text; when `voiceAutoPlay` is `false`, `speak()` shall not be called automatically (only on manual LISTEN button press).

**Validates: Requirements 3.1, 3.8, 9.1, 9.3, 9.5**

---

### Property 7: Service Worker Offline API Response

*For any* fetch request targeting the backend API (port 4000 or 8001) when the network is unavailable, the Service Worker shall return a response with HTTP status 503 and a JSON body where `offline === true`.

**Validates: Requirements 1.4**

---

### Property 8: Queue Replay Ordering and Cleanup

*For any* set of pending events in the `tya-sync-queue` with distinct timestamps, when the `online` event fires, events shall be replayed to the backend in ascending timestamp order, and each event that receives an HTTP 2xx response shall be deleted from the queue before the next event is attempted.

**Validates: Requirements 2.3, 2.4**


## Error Handling

| Failure | Handling |
|---------|---------|
| Sarvam TTS timeout (> 8s) | Fall back to Web Speech API silently; no user-visible error |
| Sarvam translate failure | Speak original English text with `en-IN` voice |
| STT unrecognised transcript | Toast "Didn't catch that — tap an option"; scenario unchanged |
| STT not available (no API) | Mic button hidden; no error shown |
| Offline bundle checksum mismatch | Log warning; refetch from network; if network unavailable, use hardcoded constants |
| Offline bundle fetch fails during SW install | Log error; continue install; app shell still works |
| IndexedDB unavailable (private browsing) | Graceful degradation — progress not queued; no crash |
| IDB event replay fails 3 times | Mark event `status: "failed"`; stop retrying; no user-visible error |
| AudioContext blocked (no gesture yet) | `playAmbientTone` returns early; no error; tone plays after first gesture |
| `savings_delta` would push `lifeSavings` below 0 | Clamp to 0 via `Math.max(0, ...)` in store action |


## Testing Strategy

### Dual Testing Approach

Both unit tests and property-based tests are required. Unit tests catch concrete bugs in specific scenarios; property tests verify that general invariants hold across all possible inputs.

**Unit tests focus on:**
- Specific scenario consequence calculations (e.g., savings_delta = -5000 from a known scenario)
- Integration between Simulation.jsx and the Zustand store
- Edge cases: lifeSavings at exactly 0, debtBalance at exactly 20001, accuracy at exactly 0.5 and 1.0
- Error conditions: Sarvam API returning 500, STT returning empty transcript, IDB unavailable

**Property tests focus on:**
- All 8 correctness properties above
- Run minimum 100 iterations per property

### Property-Based Testing Library

**Target language**: JavaScript/TypeScript
**Library**: `fast-check` (npm package `fast-check`) — the standard PBT library for JS, works in Vitest

### Property Test Configuration

Each property test must be tagged with a comment referencing the design property:

```js
// Feature: offline-voice-simulation-enhancement, Property 1: Financial State Floor Invariant
test.prop([fc.integer({ min: -100000, max: 100000 }), fc.integer({ min: -100000, max: 100000 })])(
  'lifeSavings and debtBalance never go below 0',
  (savingsDelta, debtDelta) => {
    // ...
  }
)
```

Minimum 100 iterations per property test (fast-check default is 100, so no override needed unless increasing).

### Property Test Sketches

**Property 1 — Financial State Floor:**
Generate arbitrary sequences of `savings_delta` and `debt_delta` integers. Apply each via `updateLifeSavings` and `updateDebtBalance`. Assert `lifeSavings >= 0` and `debtBalance >= 0` after every step.

**Property 2 — Bundle Round-Trip:**
Generate arbitrary bundle objects with random scenario counts, version strings, and checksum strings. Serialise to JSON, parse back. Assert all counts and string fields are identical. (The checksum field itself is tested separately via the verification function.)

**Property 3 — Queue Bounded Size:**
Generate sequences of 1–1000 insert operations. After each batch, assert `count <= 500`. Assert the oldest event (lowest id) is the one removed when cap is hit.

**Property 4 — STT Mapping:**
Generate random strings that contain one of the recognised keywords (with random surrounding text, random case). Assert the correct index is returned. Generate random strings with no keywords. Assert `onTimeout` is called.

**Property 5 — Weather Event Selection:**
Generate accuracy values in [0, 1]. Assert the returned event's `triggerCondition` matches the correct band. Generate states where all events of a type are resolved. Assert no event is returned.

**Property 6 — Voice Auto-Play:**
Generate arbitrary scenario/question objects and `voiceAutoPlay` boolean. Assert `speak` is called iff `voiceAutoPlay === true` on auto-load.

**Property 7 — SW Offline API Response:**
Generate arbitrary API endpoint URLs (port 4000/8001). Simulate offline. Assert response status is 503 and body parses to `{offline: true}`.

**Property 8 — Queue Replay Ordering:**
Generate sets of events with random timestamps. Run replay. Assert events were processed in ascending timestamp order and deleted after 2xx response.

