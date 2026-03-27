# Requirements Document

## Introduction

The Young Adult — AI Finance Simulator (TYA) targets young adults (18–30) in India, many on low-bandwidth connections and low-end Android devices. The app currently has three pillars — offline capability, voice-first interaction, and simulation depth — implemented as shallow add-ons rather than core experiences.

This feature deeply integrates all three pillars:

1. **Offline-First**: The app must be fully playable without any network connection, with all scenario content bundled, an IndexedDB sync queue for progress, and per-feature offline indicators.
2. **Voice-First**: Voice must be the primary input/output mode — scenarios, options, consequences, and debrief text are all spoken aloud. Voice answers to questions are supported. Ambient audio feedback (correct/wrong sounds) reinforces decisions.
3. **Simulation Depth with Persistent Consequences**: Financial decisions carry forward across quests. A bad credit decision in Quest 1 affects the starting balance in Quest 2. Weather events in MoneyMountain are narrative-integrated, not random pop-ups. Visual meters (savings drain, debt rise, portfolio chart) replace text-only consequence displays.

---

## Glossary

- **App**: The TYA React PWA deployed at the Cloudflare Pages URL.
- **Service_Worker**: The `sw.js` file that intercepts network requests and manages caching.
- **Scenario_Engine**: The component and data layer in `Simulation.jsx` that presents financial decision scenarios to the player.
- **Voice_Engine**: The module (`sarvam.js` + Web Speech API fallback) responsible for text-to-speech and speech-to-text.
- **Persistent_State**: The Zustand store with `persist` middleware that saves game state to `localStorage`.
- **Financial_Health**: The cumulative numeric score representing the player's simulated financial wellbeing across all quests.
- **Offline_Bundle**: A pre-packaged JSON file containing all scenario data, question data, and i18n strings, cached by the Service_Worker at install time.
- **IndexedDB_Queue**: A browser IndexedDB store that buffers progress events when offline and replays them when connectivity is restored.
- **Consequence_Visualiser**: The UI component that renders animated visual meters (savings bar, debt bar, portfolio chart) in response to player decisions.
- **Ambient_Audio**: Short synthesised or pre-recorded audio cues (correct chime, wrong buzz, level-up fanfare) played without requiring TTS.
- **Sarvam_TTS**: The Sarvam AI text-to-speech API (`api.sarvam.ai/text-to-speech`) used as the primary voice output.
- **Web_Speech_API**: The browser-native speech synthesis and recognition API used as a fallback when Sarvam_TTS is unavailable.
- **STT**: Speech-to-text — converting the player's spoken answer into a selectable option index.
- **Track**: The player persona selected during onboarding: `student`, `young`, or `pro`.
- **Quest**: A named learning mission in the Departure Board (Terminal mode) consisting of 2–3 scenarios.
- **Scenario**: A single financial decision situation with a description, 2–4 options, and per-option consequences.
- **Weather_Event**: A narrative financial disruption event in MoneyMountain (e.g., market crash, medical emergency) that presents a decision with coin consequences.
- **Debrief**: The educational explanation shown after a player makes a decision in a Scenario.
- **CAGR**: Compound Annual Growth Rate — a financial metric used in scenario calculations.
- **PWA**: Progressive Web App — a web application installable on mobile devices with offline support.

---

## Requirements

### Requirement 1: Offline-First Service Worker and Content Bundle

**User Story:** As a player on a low-bandwidth connection in rural India, I want the entire app to work without internet after the first load, so that I can learn financial skills anywhere without worrying about connectivity.

#### Acceptance Criteria

1. THE Service_Worker SHALL pre-cache the Offline_Bundle (all scenario JSON, question data, i18n strings, and font files) during the `install` event, so that all game content is available without a network request.
2. WHEN the Service_Worker activates, THE Service_Worker SHALL delete all caches with a version key different from the current cache version, so that stale content does not persist after an update.
3. WHEN a fetch request targets the `/assets/` path, THE Service_Worker SHALL respond with the cached asset without making a network request (cache-first strategy).
4. WHEN a fetch request targets an API endpoint and the network is unavailable, THE Service_Worker SHALL return a structured offline error response with HTTP status 503 and a JSON body `{"offline": true}`, so that the App can display a graceful fallback instead of a browser error.
5. WHEN the App detects `navigator.onLine === false`, THE App SHALL display a persistent offline indicator banner with the text "OFFLINE MODE — ALL CONTENT AVAILABLE" in the active language.
6. THE Offline_Bundle SHALL be a single JSON file at `/offline-bundle.json` containing all SCENARIOS, ARENA_QUESTIONS, MOUNTAIN_LEVELS, WEATHER_EVENTS, and STRINGS for both `en` and `hi` locales.
7. WHEN the Offline_Bundle fetch fails during Service_Worker install, THE Service_Worker SHALL log the error and continue installation without the bundle, so that the app shell still installs successfully.

---

### Requirement 2: IndexedDB Sync Queue for Offline Progress

**User Story:** As a player who completes quests while offline, I want my progress to be saved locally and synced when I reconnect, so that I never lose earned XP or badges.

#### Acceptance Criteria

1. THE App SHALL initialise an IndexedDB_Queue named `tya-sync-queue` with an object store `events` on first load, so that offline progress events can be persisted.
2. WHEN a player completes a quest scenario while offline, THE Scenario_Engine SHALL write a progress event `{type: "quest_progress", questId, timestamp, savings_delta}` to the IndexedDB_Queue.
3. WHEN the App detects the `online` browser event, THE App SHALL read all pending events from the IndexedDB_Queue and attempt to replay them to the backend API in chronological order.
4. WHEN an event replay succeeds (HTTP 2xx), THE App SHALL delete that event from the IndexedDB_Queue.
5. IF an event replay fails after 3 retry attempts, THEN THE App SHALL mark the event with `status: "failed"` in the IndexedDB_Queue and stop retrying, so that the queue does not grow unboundedly.
6. THE IndexedDB_Queue SHALL store a maximum of 500 events; WHEN the limit is reached, THE App SHALL discard the oldest event before inserting a new one.

---

### Requirement 3: Voice as Primary Interaction Mode in Simulation

**User Story:** As a player who prefers audio over reading, I want the scenario description, all answer options, and the consequence debrief to be read aloud automatically, so that I can engage with the app without looking at the screen.

#### Acceptance Criteria

1. WHEN a new Scenario loads in the Scenario_Engine, THE Voice_Engine SHALL automatically speak the scenario title followed by the scenario description without requiring the player to press any button.
2. AFTER the scenario description finishes speaking, THE Voice_Engine SHALL speak each answer option in sequence, prefixed by its label (e.g., "Option A: Use your savings").
3. WHEN a player selects an answer option, THE Voice_Engine SHALL speak the consequence message immediately, followed by the debrief text.
4. THE Voice_Engine SHALL use Sarvam_TTS as the primary speech provider when `VITE_SARVAM_API_KEY` is set and the network is available.
5. WHEN Sarvam_TTS is unavailable (network error, API key missing, or timeout after 8 seconds), THE Voice_Engine SHALL fall back to Web_Speech_API without interrupting the player experience.
6. THE Voice_Engine SHALL expose a `stopSpeaking()` function; WHEN a player taps any answer option while audio is playing, THE Voice_Engine SHALL call `stopSpeaking()` before processing the selection, so that audio does not overlap with the consequence.
7. WHERE the active language is `hi`, THE Voice_Engine SHALL translate English scenario text to Hindi via Sarvam translate API before passing it to Sarvam_TTS, using the `hi-IN` voice model `bulbul:v2`.
8. THE Scenario_Engine SHALL display a prominent "🔊 AUTO-PLAY ON" toggle button in the scenario header; WHEN toggled off, THE Voice_Engine SHALL not auto-speak new content but SHALL still respond to manual LISTEN button presses.

---

### Requirement 4: Voice Answer Input (Speech-to-Text)

**User Story:** As a player on a hands-free device or with accessibility needs, I want to speak my answer aloud (e.g., "Option A" or "A"), so that I can play without touching the screen.

#### Acceptance Criteria

1. THE Scenario_Engine SHALL display a microphone button labelled "🎤 SPEAK ANSWER" below the answer options when `window.SpeechRecognition` or `window.webkitSpeechRecognition` is available.
2. WHEN the player taps the microphone button, THE Voice_Engine SHALL start a STT session with language set to the active locale (`en-IN` or `hi-IN`) and a 5-second timeout.
3. WHEN the STT session returns a transcript containing "A", "option A", "पहला", or "एक", THE Scenario_Engine SHALL select option index 0 as if the player tapped it.
4. WHEN the STT session returns a transcript containing "B", "option B", "दूसरा", or "दो", THE Scenario_Engine SHALL select option index 1.
5. WHEN the STT session returns a transcript containing "C", "option C", "तीसरा", or "तीन", THE Scenario_Engine SHALL select option index 2.
6. IF the STT session times out or returns an unrecognised transcript, THEN THE Scenario_Engine SHALL display a toast "Didn't catch that — tap an option" and leave the current scenario unchanged.
7. WHILE a STT session is active, THE Scenario_Engine SHALL display a pulsing red indicator "🎤 LISTENING..." and disable the microphone button to prevent double-activation.

---

### Requirement 5: Ambient Audio Feedback

**User Story:** As a player, I want to hear distinct audio cues when I answer correctly or incorrectly, so that I get immediate sensory feedback without reading the screen.

#### Acceptance Criteria

1. THE App SHALL generate and cache three Web Audio API tones at startup: a correct-answer chime (440 Hz sine, 0.3s), a wrong-answer buzz (180 Hz sawtooth, 0.4s), and a level-up fanfare (three ascending tones: 523 Hz, 659 Hz, 784 Hz, each 0.2s).
2. WHEN a player selects the correct answer in any game mode (Simulation, Arena, MoneyMountain), THE App SHALL play the correct-answer chime within 100ms of the selection event.
3. WHEN a player selects an incorrect answer in any game mode, THE App SHALL play the wrong-answer buzz within 100ms of the selection event.
4. WHEN a player completes a quest or climbs to a new MoneyMountain level, THE App SHALL play the level-up fanfare.
5. THE App SHALL initialise the Web Audio API `AudioContext` on the first user gesture (tap or click) to comply with browser autoplay policies, so that audio plays reliably on Android Chrome.
6. WHERE the player has enabled the "🔊 AUTO-PLAY ON" voice toggle, THE Ambient_Audio chimes SHALL play before the TTS consequence speech begins, so that audio cues and voice do not overlap.

---

### Requirement 6: Consequence Visualiser — Animated Financial Meters

**User Story:** As a player, I want to see my savings, debt, and portfolio change visually and dramatically after each decision, so that I feel the real impact of my choices rather than just reading a text paragraph.

#### Acceptance Criteria

1. THE Consequence_Visualiser SHALL display three animated meters: a Savings Bar (green, 0–₹50,000), a Debt Bar (red, 0–₹50,000), and a Portfolio Bar (blue, 0–₹1,00,000), each rendered as SVG progress bars with numeric labels.
2. WHEN a player selects an answer with a positive `savings_delta`, THE Consequence_Visualiser SHALL animate the Savings Bar upward over 800ms using a CSS ease-out transition, with the numeric value counting up in real time.
3. WHEN a player selects an answer with a negative `savings_delta`, THE Consequence_Visualiser SHALL animate the Savings Bar downward over 800ms and simultaneously flash the bar red for 400ms.
4. WHEN the Savings Bar reaches 0 or below, THE Consequence_Visualiser SHALL display a "CRITICAL — EMERGENCY FUND DEPLETED" warning overlay with a red border animation.
5. THE Consequence_Visualiser SHALL display a before/after snapshot: the meter values before the decision are shown in grey on the left, and the new values after the decision are shown in colour on the right, separated by a "→" arrow.
6. WHEN the Financial_Health score drops below 30% of the maximum, THE Consequence_Visualiser SHALL trigger a screen-edge red pulse animation (matching the existing `wz-flash` CSS animation pattern) to signal danger.
7. THE Consequence_Visualiser SHALL be embedded directly in the Scenario_Engine consequence panel, replacing the current text-only consequence display, so that visual impact is the primary feedback mechanism.

---

### Requirement 7: Persistent Financial State Across Quests

**User Story:** As a player, I want my financial decisions in one quest to affect my starting conditions in the next quest, so that the simulation feels like a real life journey with meaningful consequences.

#### Acceptance Criteria

1. THE Persistent_State SHALL store a `lifeSavings` field (integer, default 10000) representing the player's simulated savings balance across all quests.
2. WHEN a player completes a Scenario with a non-zero `savings_delta`, THE Persistent_State SHALL update `lifeSavings` by adding `savings_delta`, with a floor of 0 (savings cannot go negative).
3. WHEN a new Scenario loads, THE Scenario_Engine SHALL display the current `lifeSavings` value in the quest header as "LIFE SAVINGS: ₹X,XXX", so that the player sees their cumulative financial position.
4. WHEN `lifeSavings` is below 5000 at the start of a Scenario, THE Scenario_Engine SHALL prepend a contextual warning to the scenario description: "⚠ LOW SAVINGS — You have ₹X left. Choose carefully."
5. THE Persistent_State SHALL store a `debtBalance` field (integer, default 0) representing accumulated debt from poor decisions.
6. WHEN a player selects an option whose consequence includes a `debt_delta` value, THE Persistent_State SHALL update `debtBalance` by adding `debt_delta`, with a floor of 0.
7. WHEN `debtBalance` exceeds 20000, THE Scenario_Engine SHALL display a persistent "DEBT ALERT: ₹X IN DEBT" banner at the top of every scenario, so that the player is constantly reminded of their debt burden.
8. THE Persistent_State SHALL expose a `resetLifeState()` action that resets `lifeSavings` to 10000 and `debtBalance` to 0; THE App SHALL call this action when the player explicitly starts a "New Game" from the Intel dashboard.

---

### Requirement 8: Narrative-Integrated Weather Events in MoneyMountain

**User Story:** As a player climbing Money Mountain, I want weather events to feel like natural consequences of my climbing decisions rather than random interruptions, so that the simulation feels coherent and educational.

#### Acceptance Criteria

1. WHEN a player completes all questions in a MoneyMountain level, THE MoneyMountain component SHALL evaluate the player's answer accuracy for that level (correct answers / total questions) and select a Weather_Event whose `triggerCondition` matches the accuracy band: `accuracy < 0.5` triggers a negative event (market crash, medical bill), `accuracy >= 0.5 && accuracy < 1.0` triggers a neutral event (inflation notice), `accuracy === 1.0` triggers a positive event (bonus income, tax refund).
2. THE Weather_Event data SHALL include a `triggerCondition` field (`"low_accuracy"`, `"medium_accuracy"`, `"high_accuracy"`) on each event object in `mountainData.js`.
3. WHEN a Weather_Event is triggered, THE Voice_Engine SHALL automatically speak the event title and description before the player sees the options, so that the event feels like a live news broadcast.
4. WHEN a player resolves a Weather_Event, THE Consequence_Visualiser SHALL animate the coin delta on the MoneyMountain coin counter (up for positive, down for negative) over 600ms.
5. THE MoneyMountain component SHALL display a "FINANCIAL FORECAST" panel in the map view showing the next likely Weather_Event type based on the player's current accuracy trend, so that players can anticipate consequences.
6. IF a player has already resolved all Weather_Events of a given `triggerCondition` type, THEN THE MoneyMountain component SHALL not trigger another event of that type, so that events are not repeated.

---

### Requirement 9: Voice Reading of Options, Consequences, and Debrief in All Game Modes

**User Story:** As a player using the Finance Arena or Money Mountain, I want the question, options, and feedback to be read aloud just like in Simulation mode, so that voice is a consistent experience across the whole app.

#### Acceptance Criteria

1. WHEN a new question loads in FinanceArena, THE Voice_Engine SHALL automatically speak the question text if the "🔊 AUTO-PLAY ON" toggle is active.
2. WHEN a player answers a FinanceArena question, THE Voice_Engine SHALL speak the `explain` text for that question.
3. WHEN a new question loads in MoneyMountain, THE Voice_Engine SHALL automatically speak the question text if the "🔊 AUTO-PLAY ON" toggle is active.
4. WHEN a player answers a MoneyMountain question correctly, THE Voice_Engine SHALL speak the `tip` text for that question.
5. THE "🔊 AUTO-PLAY ON" toggle state SHALL be stored in the Persistent_State under the key `voiceAutoPlay` (boolean, default `true`) and persist across sessions.
6. WHEN the active language is `hi`, THE Voice_Engine SHALL use the Hindi text from the `TRACK_SCENARIOS` i18n data for Arena and Mountain questions, so that bilingual players hear content in their preferred language.

---

### Requirement 10: Offline Indicator Per Feature

**User Story:** As a player, I want to know which features are available offline and which require a connection, so that I am not surprised by failures when I have no internet.

#### Acceptance Criteria

1. THE App SHALL display a feature availability matrix in the Intel dashboard listing each game mode (Terminal, MoneyMountain, Arena, Intel) with an "OFFLINE OK" or "REQUIRES NETWORK" badge.
2. WHEN the App is offline and the player navigates to a feature that requires network (e.g., Sarvam TTS), THE App SHALL display an inline notice "🔇 Voice unavailable offline — using device TTS" rather than silently failing.
3. WHEN the App is offline and the player attempts to load a Scenario, THE Scenario_Engine SHALL load scenario data from the Offline_Bundle cached by the Service_Worker, so that quests are fully playable without network.
4. THE Service_Worker SHALL add a custom response header `X-TYA-Source: cache` to all responses served from cache, so that the App can detect and display "Loaded from offline cache" in the Intel dashboard diagnostics panel.
5. WHEN the App transitions from offline to online, THE App SHALL display a toast notification "🟢 Back online — syncing progress..." for 3 seconds, so that the player knows their queued events are being replayed.

---

### Requirement 11: Round-Trip Integrity for Offline Bundle

**User Story:** As a developer, I want the offline bundle to be validated on load so that corrupted or outdated bundles do not silently serve wrong scenario data to players.

#### Acceptance Criteria

1. THE Offline_Bundle JSON SHALL include a `version` field matching the app's `VITE_APP_VERSION` environment variable and a `checksum` field containing the SHA-256 hex digest of the bundle content excluding the `checksum` field itself.
2. WHEN the App loads the Offline_Bundle from cache, THE App SHALL recompute the SHA-256 checksum of the bundle content and compare it to the stored `checksum` field.
3. IF the computed checksum does not match the stored checksum, THEN THE App SHALL discard the cached bundle, fetch a fresh copy from the network, and log a warning `[offline-bundle] checksum mismatch — refetching`.
4. FOR ALL valid Offline_Bundle objects, serialising the bundle to JSON and parsing it back SHALL produce an object with identical `version`, `checksum`, and scenario counts (round-trip property).
5. WHEN the network is unavailable and the Offline_Bundle checksum validation fails, THE App SHALL fall back to the hardcoded `SCENARIOS` and `ARENA_QUESTIONS` constants in the source code, so that the app never shows an empty quest board.
