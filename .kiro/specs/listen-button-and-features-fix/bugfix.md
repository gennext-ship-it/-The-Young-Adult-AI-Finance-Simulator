# Bugfix Requirements Document

## Introduction

Four features in the finance simulation app are broken or non-functional:

1. **LISTEN button (🔊)** — The button exists in `Simulation.jsx` and calls `speak()` from `sarvam.js`, but `Simulation.jsx` is severely corrupted (truncated scenario data with broken string literals and missing consequence entries). The component fails to render at all, so the LISTEN button is never reachable.

2. **Financial Health bar** — The `HealthBar` component exists and is wired to `healthDelta` state, but because `Simulation.jsx` is broken/corrupted, the entire simulation view fails to mount. Even if it did render, `healthDelta` starts at 0 and only updates on `decide()`, so the bar shows a static neutral state rather than updating green/amber/red as decisions are made.

3. **Outcome Story** — The `OutcomeStoryCard` component exists in `Simulation.jsx` but the quest-complete screen is cut off mid-render (the JSX is truncated). The completion screen never shows the narrative quote card before the "RETURN TO BOARD" button.

4. **Radar chart + Download Report Card** — Both `RadarChart` and `DownloadReportCard` are implemented in `FinanceDashboard.jsx` and are rendered in the INTEL tab. However, the radar chart is nested inside `LongitudinalMetrics` in a flex container alongside the skill bars — it renders correctly in wide viewports but collapses/disappears on narrow screens due to `flex: '0 0 240px'` with no fallback. The Download Report Card button is already present in the header next to RESET PROFILE and works correctly.

The root cause of issues 1–3 is that `Simulation.jsx` has been corrupted: scenario data strings are truncated mid-sentence, consequence objects are missing entries (e.g. option `C` for `sc-001` is cut off), and `description` keys are truncated (`descriptio8 months...`). This causes parse errors that prevent the entire module from loading.

---

## Bug Analysis

### Current Behavior (Defect)

1.1 WHEN a user navigates to any quest scenario in the Terminal tab THEN the system fails to render the Simulation component due to JavaScript parse errors caused by corrupted/truncated string data in `Simulation.jsx`

1.2 WHEN the Simulation component fails to parse THEN the system does not display the scenario card, the LISTEN button, the Financial Health bar, or the Outcome Story screen

1.3 WHEN a user completes all scenarios in a quest THEN the system does not show the `OutcomeStoryCard` narrative quote before the "RETURN TO BOARD" button because the JSX in the quest-complete block is truncated

1.4 WHEN the INTEL tab is viewed on a narrow viewport (< ~600px wide) THEN the radar pentagon chart collapses and disappears because its flex container uses a fixed `flex: '0 0 240px'` with no responsive fallback

### Expected Behavior (Correct)

2.1 WHEN a user navigates to any quest scenario THEN the system SHALL render the full Simulation component with the scenario card, LISTEN button, Financial Health bar, and progress dots

2.2 WHEN a user clicks the 🔊 LISTEN button on a scenario card THEN the system SHALL call `speak()` with the scenario description text and display "PLAYING..." while audio plays, then revert to "LISTEN"

2.3 WHEN a user makes a decision in a scenario THEN the system SHALL update the Financial Health bar color — green (HEALTHY) when `healthDelta >= 0` and net savings are positive, amber (AT RISK) when moderately negative, red (CRITICAL) when severely negative

2.4 WHEN a user completes all scenarios in a quest THEN the system SHALL display the `OutcomeStoryCard` narrative quote card (with the italic bordered quote and net impact score) before the "RETURN TO BOARD" button

2.5 WHEN the INTEL tab is viewed at any viewport width THEN the system SHALL display the radar pentagon chart above the skill bars, wrapping to a stacked layout on narrow screens

### Unchanged Behavior (Regression Prevention)

3.1 WHEN a user selects a quest from the Departure Board THEN the system SHALL CONTINUE TO load the correct quest definition and scenario set for that quest

3.2 WHEN a user makes a correct financial decision THEN the system SHALL CONTINUE TO award XP, update quest progress, and show the XP toast notification

3.3 WHEN a user completes a quest THEN the system SHALL CONTINUE TO award the quest badge, update `completedQuests` in the game store, and mark the quest as COMPLETE on the board

3.4 WHEN the INTEL tab loads THEN the system SHALL CONTINUE TO show the longitudinal metrics grid, market intel panels, and power-up glossary

3.5 WHEN the user clicks "↓ DOWNLOAD REPORT CARD" THEN the system SHALL CONTINUE TO generate and download the `.txt` report file with skill scores, badges, and quest history

3.6 WHEN the user clicks "↺ RESET PROFILE" THEN the system SHALL CONTINUE TO clear the player profile and return to onboarding
