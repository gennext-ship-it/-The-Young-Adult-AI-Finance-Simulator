# Implementation Plan: Offline Voice Simulation Enhancement

## Overview

Implement three deeply integrated pillars — offline-first, voice+visuals, and simulation depth — across the TYA React PWA. Tasks are ordered so each step builds on the previous, with no orphaned code. All implementation is in JavaScript/JSX targeting the existing Vite + React 18 + Zustand stack.

## Tasks

- [x] 1. Persistent State Schema
  - [x] 1.1 Add `lifeSavings`, `debtBalance`, `portfolioValue`, `voiceAutoPlay` fields and their actions to `gameStore.js`
    - Add fields: `lifeSavings: 10000`, `debtBalance: 0`, `portfolioValue: 0`, `voiceAutoPlay: true`
    - Add actions: `updateLifeSavings(delta)`, `updateDebtBalance(delta)`, `resetLifeState()`, `setVoiceAutoPlay(val)`
    - `updateLifeSavings` must clamp to floor 0 and accumulate positive deltas into `portfolioValue`
    - `updateDebtBalance` must clamp to floor 0
    - _Requirements: 7.1, 7.2, 7.5, 7.6, 7.8, 9.5_

  - [ ]* 1.2 Write property test for Financial State Floor Invariant
    - Install `fast-check` as a dev dependency: `cd client && npm install --save-dev fast-check`
    - Create `client/src/__tests__/gameStore.property.test.js`
    - **Property 1: Financial State Floor Invariant**
    - **Validates: Requirements 7.2, 7.6**
    - Generate arbitrary sequences of `savings_delta` and `debt_delta` integers via `fc.array(fc.integer({ min: -100000, max: 100000 }))`
    - Apply each via `updateLifeSavings` and `updateDebtBalance` on a fresh store instance
    - Assert `lifeSavings >= 0` and `debtBalance >= 0` after every step

- [x] 2. Service Worker + Offline Bundle
  - [x] 2.1 Upgrade `client/public/sw.js` to `tya-v5`
    - Bump `CACHE` constant from `'tya-v4'` to `'tya-v5'`
    - Add `'/offline-bundle.json'` to the `PRECACHE` array (with try/catch so install continues on failure per R1.7)
    - Add offline API fallback: when `url.port === '4000' || url.port === '8001'` and network is unavailable, return `new Response(JSON.stringify({ offline: true }), { status: 503, headers: { 'Content-Type': 'application/json' } })`
    - Inject `X-TYA-Source: cache` header on all responses served from cache (clone response, add header)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.7, 10.4_

  - [ ]* 2.2 Write property test for Service Worker Offline API Response
    - Create `client/src/__tests__/sw.property.test.js`
    - **Property 7: Service Worker Offline API Response**
    - **Validates: Requirements 1.4**
    - Generate arbitrary API endpoint URLs with port 4000 or 8001 using `fc.constantFrom('4000', '8001')` and `fc.webPath()`
    - Simulate offline by mocking `fetch` to throw `TypeError('Failed to fetch')`
    - Assert response status is 503 and `JSON.parse(body).offline === true`

  - [x] 2.3 Create `client/scripts/offline-bundle-plugin.js` (Vite plugin)
    - Export a default Vite plugin named `vite-plugin-offline-bundle`
    - Hook into `generateBundle` (runs only during build, not dev)
    - Dynamically import `SCENARIOS` from `../src/components/Simulation.jsx`, `ARENA_QUESTIONS` from `../src/components/FinanceArena.jsx`, `MOUNTAIN_LEVELS` and `WEATHER_EVENTS` from `../src/data/mountainData.js`, `STRINGS` from `../src/i18n.js`
    - Assemble bundle object with `checksum: ""`; compute SHA-256 via Node `crypto.createHash('sha256')`; set `bundle.checksum = hash`
    - Write `client/public/offline-bundle.json` via `this.emitFile` or `fs.writeFileSync`
    - _Requirements: 1.6, 11.1_

  - [x] 2.4 Create `client/src/offlineBundle.js`
    - Export `async function loadOfflineBundle()`: fetch `/offline-bundle.json`, verify checksum, return bundle or null on mismatch
    - Export `async function verifyOfflineBundle(bundle)`: recompute SHA-256 via `crypto.subtle.digest` with `checksum` field set to `""`, compare to stored checksum
    - On checksum mismatch: log `[offline-bundle] checksum mismatch — refetching`, fetch fresh, re-cache; if network unavailable return `null`
    - _Requirements: 11.2, 11.3, 11.5_

  - [ ]* 2.5 Write property test for Offline Bundle Round-Trip
    - Create `client/src/__tests__/offlineBundle.property.test.js`
    - **Property 2: Offline Bundle Round-Trip**
    - **Validates: Requirements 11.4**
    - Generate arbitrary bundle objects with `fc.record({ version: fc.string(), checksum: fc.string(), scenarios: fc.dictionary(fc.string(), fc.array(fc.object())), arenaQuestions: fc.array(fc.object()), mountainLevels: fc.array(fc.object()), weatherEvents: fc.array(fc.object()) })`
    - Serialise to JSON and parse back; assert `version`, `checksum`, and all array `.length` values are identical

  - [x] 2.6 Register the plugin in `client/vite.config.js`
    - Import `offlineBundlePlugin` from `'./scripts/offline-bundle-plugin.js'`
    - Add to `plugins` array: `offlineBundlePlugin()`
    - _Requirements: 1.6_

- [x] 3. IndexedDB Sync Queue
  - [x] 3.1 Implement `tya-sync-queue` IndexedDB initialisation and write helpers in `client/src/App.jsx`
    - On component mount, open IndexedDB `tya-sync-queue` v1 with object store `events` (keyPath: `id`, autoIncrement: true; fields: `type`, `questId`, `timestamp`, `savings_delta`, `status`, `retries`)
    - Export/expose `writeQueueEvent(event)` helper: check count; if >= 500, delete oldest (lowest id) in same transaction; then add new event with `status: "pending"`, `retries: 0`
    - Gracefully degrade if IndexedDB is unavailable (private browsing) — catch errors, no crash
    - _Requirements: 2.1, 2.6_

  - [x] 3.2 Implement online-event queue replay in `client/src/App.jsx`
    - On `online` browser event, read all events with `status: "pending"` ordered by `timestamp` ascending
    - For each event: POST to `/api/sync`; on HTTP 2xx delete from IDB; on failure increment `retries`; if `retries >= 3` set `status: "failed"` and skip
    - Replay is sequential (not parallel) to preserve chronological order
    - Show back-online toast "🟢 Back online — syncing progress..." for 3 seconds after replay starts
    - _Requirements: 2.3, 2.4, 2.5, 10.5_

  - [ ]* 3.3 Write property test for IndexedDB Queue Bounded Size
    - Create `client/src/__tests__/syncQueue.property.test.js`
    - **Property 3: IndexedDB Queue Bounded Size**
    - **Validates: Requirements 2.6**
    - Use `fake-indexeddb` or an in-memory mock; generate sequences of 1–1000 insert operations via `fc.array(fc.record({ type: fc.string(), timestamp: fc.date() }), { minLength: 1, maxLength: 1000 })`
    - After each batch assert `count <= 500`; assert the event with the lowest `id` is the one removed when cap is hit

  - [ ]* 3.4 Write property test for Queue Replay Ordering and Cleanup
    - **Property 8: Queue Replay Ordering and Cleanup**
    - **Validates: Requirements 2.3, 2.4**
    - Generate sets of pending events with random timestamps via `fc.array(fc.record({ timestamp: fc.date(), type: fc.string() }), { minLength: 1, maxLength: 50 })`
    - Mock `fetch` to return HTTP 200; run replay; assert events were processed in ascending timestamp order and deleted after 2xx response

- [ ] 4. Checkpoint — Core infrastructure complete
  - Ensure `gameStore.js` has all new fields and actions, `sw.js` is on `tya-v5`, `offlineBundle.js` exports both functions, and `App.jsx` has IDB init + replay. Ask the user if questions arise.

- [x] 5. Voice Engine
  - [x] 5.1 Add `stopSpeaking()` and `startSTT()` exports to `client/src/sarvam.js`
    - Add module-level `let currentAudio = null` ref
    - In the existing TTS path, assign the `Audio` object to `currentAudio` before `.play()`; on `onended`/`onerror` set `currentAudio = null`
    - Export `stopSpeaking()`: call `window.speechSynthesis.cancel()`; if `currentAudio` is set, call `.pause()` and set to `null`
    - Export `startSTT(lang, onResult, onTimeout)`: create `SpeechRecognition` (webkit prefix fallback); set `lang`, `interimResults: false`, `maxAlternatives: 1`; start; set 5s timeout calling `onTimeout()`; on result normalise transcript and map to index 0/1/2 or call `onTimeout()`
    - Reduce TTS `abortAfter` from `20000` to `8000` in the TTS step
    - _Requirements: 3.5, 3.6, 4.1, 4.2, 4.3, 4.4, 4.5, 4.6_

  - [ ]* 5.2 Write property test for STT Transcript-to-Option Mapping
    - Create `client/src/__tests__/sarvam.property.test.js`
    - **Property 4: STT Transcript-to-Option Mapping**
    - **Validates: Requirements 4.3, 4.4, 4.5, 4.6**
    - Generate strings containing recognised keywords with random surrounding text and random case via `fc.string()` combined with `fc.constantFrom('a','A','option a','option A','पहला','एक','b','B','option b','option B','दूसरा','दो','c','C','option c','option C','तीसरा','तीन')`
    - Assert correct index (0, 1, or 2) is returned for each keyword family
    - Generate random strings with no keywords; assert `onTimeout` is called

- [x] 6. Ambient Audio
  - [x] 6.1 Create `client/src/ambientAudio.js` with Web Audio API tone synthesis
    - Module-level `let audioCtx = null`
    - On first `click` or `touchstart` on `document` (one-time listener), initialise `audioCtx = new AudioContext()`
    - Export `playAmbientTone(type)` where `type` is `'correct'` | `'wrong'` | `'fanfare'`
    - `'correct'`: 440 Hz sine, 0.3s; `'wrong'`: 180 Hz sawtooth, 0.4s; `'fanfare'`: three oscillators at 523/659/784 Hz sine, 0.2s each with start offsets 0/0.2/0.4s
    - Gain envelope: ramp 0 → 0.3 over 10ms, then 0.3 → 0 over remaining duration
    - Return early (no error) if `audioCtx` is null (gesture not yet received)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_

- [x] 7. Consequence Visualiser
  - [x] 7.1 Build `ConsequenceVisualiser` component inline in `client/src/components/Simulation.jsx`
    - Render three SVG meters: Savings Bar (green `#00ff88`, 0–50000), Debt Bar (red `#ff3333`, 0–50000), Portfolio Bar (blue `#4a9aff`, 0–100000)
    - Each meter: `<rect>` background + `<rect>` fill with `width` driven by CSS `transition: width 800ms ease-out`
    - Animate numeric value via `requestAnimationFrame` counter loop during 800ms
    - Display before/after snapshot: grey before value → coloured after value with "→" separator
    - When `lifeSavings <= 0` after delta: render "CRITICAL — EMERGENCY FUND DEPLETED" overlay with red border using `wz-flash` animation
    - When `Financial_Health < 30%` of max (lifeSavings < 5000): briefly add `wz-shaking` class to wrapper div
    - Props: `beforeSavings`, `afterSavings`, `beforeDebt`, `afterDebt`, `beforePortfolio`, `afterPortfolio`, `savingsDelta`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7_

- [x] 8. Simulation Voice + STT
  - [x] 8.1 Add AUTO-PLAY toggle, auto-speak, STT mic button, LOW SAVINGS warning, DEBT ALERT banner, and ConsequenceVisualiser to `client/src/components/Simulation.jsx`
    - Read `voiceAutoPlay`, `lifeSavings`, `debtBalance`, `updateLifeSavings`, `updateDebtBalance`, `setVoiceAutoPlay` from store
    - Add "🔊 AUTO-PLAY ON/OFF" toggle button in scenario header; on toggle call `setVoiceAutoPlay(!voiceAutoPlay)`; ARIA label per design doc
    - On scenario load: if `voiceAutoPlay`, call `speak(title + ". " + description)`, then after resolve speak options sequence
    - On option tap: call `stopSpeaking()` first, then `playAmbientTone('correct'|'wrong')`, then `speak(consequence.message + ". " + consequence.debrief)`
    - Apply `savings_delta` via `updateLifeSavings(delta)` and `debt_delta` via `updateDebtBalance(delta)` on consequence
    - Capture before/after snapshots and pass to `ConsequenceVisualiser`; replace text-only consequence div
    - If `lifeSavings < 5000`: prepend "⚠ LOW SAVINGS — You have ₹{lifeSavings} left. Choose carefully." to scenario description
    - If `debtBalance > 20000`: render persistent amber "DEBT ALERT: ₹{debtBalance} IN DEBT" banner at top
    - Show "🎤 SPEAK ANSWER" mic button when `window.SpeechRecognition || window.webkitSpeechRecognition` is available
    - On mic tap: call `startSTT(lang, onResult, onTimeout)`; show pulsing "🎤 LISTENING..." indicator; disable mic button during session; on timeout show toast "Didn't catch that — tap an option"
    - Write `{type: "quest_progress", questId, timestamp, savings_delta}` to IndexedDB queue when offline
    - Add ARIA labels per design doc accessibility table
    - _Requirements: 3.1, 3.2, 3.3, 3.6, 3.8, 4.1, 4.2, 4.6, 4.7, 5.2, 5.3, 5.6, 6.7, 7.2, 7.3, 7.4, 7.6, 7.7, 10.3_

  - [x] 8.2 Add three new scam scenarios to the `SCENARIOS` object in `client/src/components/Simulation.jsx`
    - Add `sc-scam-03` (WhatsApp Job Offer Scam) with consequences including `savings_delta` and `debt_delta` fields per design doc
    - Add `sc-scam-04` (Instant Loan App Trap) with consequences per design doc
    - Add `sc-scam-05` (Influencer Investment Scheme) with consequences per design doc
    - Each consequence object must include `debt_delta: 0` (or non-zero where applicable) for backward compatibility
    - _Requirements: (new scenario content — supports 7.5, 7.6)_

- [x] 9. MoneyMountain Enhancements
  - [x] 9.1 Add `triggerCondition` field to all `WEATHER_EVENTS` and add two positive events in `client/src/data/mountainData.js`
    - Add `triggerCondition: "low_accuracy"` to: MARKET CRASH, UNEXPECTED MEDICAL BILL, GET-RICH-QUICK SCHEME
    - Add `triggerCondition: "medium_accuracy"` to: INFLATION SURGE, LIFESTYLE INFLATION
    - Add new event `BONUS INCOME`: `triggerCondition: "high_accuracy"`, `coinDelta: +25`, description per design doc
    - Add new event `TAX REFUND`: `triggerCondition: "high_accuracy"`, `coinDelta: +20`, description per design doc
    - _Requirements: 8.2_

  - [x] 9.2 Replace random weather trigger with accuracy-band trigger, add FINANCIAL FORECAST panel, and add auto-speak in `client/src/components/MoneyMountain.jsx`
    - After all questions in a level are answered, compute `accuracy = correctAnswers / totalQuestionsInLevel`
    - Select weather event by matching `triggerCondition` to accuracy band; skip if all events of that type are in `weatherSurvived`
    - When weather event triggers: if `voiceAutoPlay`, call `speak(event.title + ". " + event.description)` before showing options
    - Animate coin delta on `resolveWeather` over 600ms (CSS transition on coin counter)
    - Add "FINANCIAL FORECAST" panel in map view: show accuracy trend and next likely event type icon (⛈/🌤/☀)
    - On question load: if `voiceAutoPlay`, call `speak(question.text)`; on correct answer call `speak(question.tip)`
    - _Requirements: 8.1, 8.3, 8.4, 8.5, 8.6, 9.3, 9.4_

  - [ ]* 9.3 Write property test for Accuracy-Driven Weather Event Selection
    - Create `client/src/__tests__/mountainWeather.property.test.js`
    - **Property 5: Accuracy-Driven Weather Event Selection**
    - **Validates: Requirements 8.1, 8.6**
    - Generate accuracy values in [0, 1] via `fc.float({ min: 0, max: 1 })`
    - Assert returned event's `triggerCondition` matches the correct band
    - Generate states where all events of a type are in `weatherSurvived`; assert no event is returned

- [x] 10. FinanceArena Voice
  - [x] 10.1 Add auto-speak for questions and explain text in `client/src/components/FinanceArena.jsx`
    - Read `voiceAutoPlay` from store
    - On question load: if `voiceAutoPlay`, call `speak(question.text)`
    - On answer: call `speak(question.explain)` (regardless of auto-play — this is consequence feedback)
    - Play `playAmbientTone('correct'|'wrong')` on answer before speaking explain text
    - _Requirements: 9.1, 9.2, 5.2, 5.3_

  - [ ]* 10.2 Write property test for Voice Auto-Play Consistency
    - **Property 6: Voice Auto-Play Consistency Across Game Modes**
    - **Validates: Requirements 3.1, 3.8, 9.1, 9.3, 9.5**
    - Mock `speak` function; generate arbitrary question/scenario objects and `voiceAutoPlay` boolean via `fc.boolean()`
    - Assert `speak` is called on auto-load iff `voiceAutoPlay === true`
    - Assert `speak` is always called on manual LISTEN button press regardless of `voiceAutoPlay`

- [ ] 11. Checkpoint — Voice and audio wired
  - Ensure `stopSpeaking`, `startSTT` are exported from `sarvam.js`, `playAmbientTone` works in `ambientAudio.js`, and all three game modes call `speak()` correctly. Ask the user if questions arise.

- [x] 12. Onboarding UX Copy
  - [x] 12.1 Update hero copy and add three feature cards to the welcome step in `client/src/components/Onboarding.jsx`
    - Update headline to "THE YOUNG ADULT" and subhead to "MISSION BRIEFING: Real financial decisions. Real consequences. Works anywhere — even offline."
    - Add three feature cards below the headline:
      - Card 1: "DECISION ENGINE — Make real financial calls. Every choice has a consequence that follows you."
      - Card 2: "ADAPTIVE SCENARIOS — Your track and past decisions shape what comes next. No two missions are the same."
      - Card 3: "WORKS ANYWHERE — Full offline play after first load. Scenarios speak to you — no screen required."
    - _Requirements: (UX copy per design doc)_

- [x] 13. FinanceDashboard Enhancements
  - [x] 13.1 Add feature availability matrix, diagnostics panel, and New Game button to `client/src/components/FinanceDashboard.jsx`
    - Add feature availability matrix: list Terminal, MoneyMountain, Arena, Intel each with "OFFLINE OK" or "REQUIRES NETWORK" badge
    - Add diagnostics panel: fetch `/offline-bundle.json` with `cache: 'only-if-cached'`; read `X-TYA-Source` response header; display "Loaded from offline cache" if header is present
    - Add "NEW GAME" button that calls `resetLifeState()` from store; confirm before resetting
    - When offline and Sarvam TTS unavailable: display inline notice "🔇 Voice unavailable offline — using device TTS"
    - _Requirements: 7.8, 10.1, 10.2, 10.4_

- [x] 14. App.jsx Offline Indicators
  - [x] 14.1 Update offline banner text and add back-online toast in `client/src/App.jsx`
    - Update offline banner text to "OFFLINE MODE — ALL CONTENT AVAILABLE" (per R1.5)
    - Add back-online toast state: when `online` event fires, show "🟢 Back online — syncing progress..." toast for 3 seconds
    - Toast renders as a fixed-position overlay (styled in index.css)
    - _Requirements: 1.5, 10.5_

- [x] 15. CSS Enhancements
  - [x] 15.1 Add all new component styles to `client/src/index.css`
    - ConsequenceVisualiser: `.cv-meter-bg`, `.cv-meter-fill` (with `transition: width 800ms ease-out`), `.cv-before-after`, `.cv-critical-overlay`
    - STT indicator: `.stt-listening` (pulsing red animation)
    - DEBT ALERT banner: `.debt-alert-banner` (amber background, monospace font)
    - LOW SAVINGS warning: `.low-savings-warning` (amber text, warning icon)
    - FINANCIAL FORECAST panel: `.forecast-panel` (terminal-style border, icon + text)
    - Back-online toast: `.back-online-toast` (fixed bottom-right, green, fade-out animation)
    - Feature availability matrix: `.feature-matrix`, `.badge-offline-ok`, `.badge-requires-network`
    - _Requirements: 6.1, 6.4, 7.4, 7.7, 8.5, 10.5_

- [ ] 16. Checkpoint — UI complete
  - Ensure all visual components render without errors, CSS classes are applied, and the offline banner + back-online toast work correctly. Ask the user if questions arise.

- [x] 17. Build + Deploy
  - [x] 17.1 Run production build
    - Run `cd client && npm run build`
    - Verify `client/dist` contains `offline-bundle.json` (generated by Vite plugin)
    - Verify no build errors
    - _Requirements: all_

  - [x] 17.2 Deploy to Cloudflare Pages
    - Run `npx wrangler pages deploy client/dist --project-name the-young-adult-afs`
    - Verify deployment URL is live and PWA installs correctly
    - _Requirements: all_

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Property tests use `fast-check` — install with `cd client && npm install --save-dev fast-check`
- Checkpoints ensure incremental validation before moving to the next phase
- All new styles go into `index.css` — no new CSS files
- All new state goes into `gameStore.js` — no new state management libraries
- The offline bundle is generated at build time by the Vite plugin, not fetched from a server
