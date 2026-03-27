# The Young Adult — AI Finance Simulator

> Simulation-first financial literacy for young India. Real decisions. Real consequences. Works offline.

**Live demo:** https://3b401350.the-young-adult-afs.pages.dev

A gamified PWA that teaches financial literacy through consequence-bearing scenarios — budgeting, credit traps, scam detection, crypto risk, investing, and retirement planning. Built for young adults (18–30) in India on low-bandwidth connections and low-end Android devices.

---

## Three Core Pillars

| Pillar | What it means |
|---|---|
| **Offline-First** | Fully playable after first load. Service worker pre-caches all content. IndexedDB sync queue for offline progress. |
| **Voice + Visuals** | Scenarios auto-speak via Sarvam AI TTS. STT hands-free answers. Ambient audio chimes. Animated consequence meters replace text-only feedback. |
| **Simulation Depth** | Decisions carry forward. `lifeSavings` and `debtBalance` persist across quests. Weather events in Money Mountain are accuracy-driven, not random. |

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 18, Vite, Zustand, Tailwind CSS |
| Voice | Sarvam AI TTS/Translate (`bulbul:v2`), Web Speech API fallback |
| Offline | Service Worker (Cache API), IndexedDB sync queue, offline-bundle.json |
| Audio | Web Audio API (synthesised tones — no audio files) |
| Backend | Node.js + Express (progress sync, optional) |
| AI Engine | Python FastAPI (behavioural nudges, optional) |
| Deploy | Cloudflare Pages (frontend), Wrangler CLI |

---

## Game Modes

- **Terminal** — Quest-based financial decision scenarios (Budget, Credit, Scam, Crypto, Invest, Retire)
- **Money Mountain** — Climb 5 levels answering financial questions, face accuracy-driven weather events
- **Finance Arena** — Warzone-style timed quiz with warrior operators, combo system, and world tour victory
- **Intel Dashboard** — Longitudinal metrics, live market data, power-up glossary, offline diagnostics

---

## Quick Start

### Prerequisites
- Node.js 20 LTS
- npm 10+

### Run locally

```bash
# Clone
git clone https://github.com/YOUR_USERNAME/the-young-adult-afs.git
cd the-young-adult-afs

# Install frontend deps
cd client
npm install

# Set up environment (optional — voice features need Sarvam API key)
cp ../.env.example .env
# Add VITE_SARVAM_API_KEY=your_key_here to client/.env

# Start dev server
npm run dev
# → http://localhost:5173
```

### Build + Deploy to Cloudflare Pages

```bash
cd client
npm run build
npx wrangler pages deploy dist --project-name the-young-adult-afs
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SARVAM_API_KEY` | Optional | Sarvam AI API key for TTS + translation. Falls back to Web Speech API if not set. |
| `VITE_APP_VERSION` | Optional | App version string embedded in offline bundle. Defaults to `1.0.0`. |

Copy `.env.example` to `client/.env` and fill in values.

---

## Project Structure

```
the-young-adult-afs/
├── client/                        # React PWA (Vite)
│   ├── public/
│   │   ├── sw.js                  # Service worker (tya-v5, offline-first)
│   │   ├── offline-bundle.json    # Generated at build time
│   │   └── fonts/                 # Self-hosted woff2 fonts (offline-safe)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Simulation.jsx     # Quest engine + ConsequenceVisualiser + STT
│   │   │   ├── MoneyMountain.jsx  # Climb game + accuracy-driven weather
│   │   │   ├── FinanceArena.jsx   # Warzone quiz + warrior system
│   │   │   ├── DepartureBoard.jsx # Quest selection board
│   │   │   ├── FinanceDashboard.jsx # Intel + offline diagnostics
│   │   │   └── Onboarding.jsx     # 4-step player profile setup
│   │   ├── store/
│   │   │   └── gameStore.js       # Zustand store (XP, quests, life savings, voice)
│   │   ├── data/
│   │   │   └── mountainData.js    # Mountain levels, weather events, summit tools
│   │   ├── sarvam.js              # TTS + STT + stopSpeaking + startSTT
│   │   ├── ambientAudio.js        # Web Audio API tones (correct/wrong/fanfare)
│   │   ├── offlineBundle.js       # Bundle loader + SHA-256 checksum verifier
│   │   ├── i18n.js                # EN + HI strings
│   │   ├── App.jsx                # Routing + IndexedDB queue + online/offline
│   │   └── index.css              # All styles (no CSS modules)
│   ├── scripts/
│   │   └── offline-bundle-plugin.js  # Vite plugin — generates offline-bundle.json
│   └── vite.config.js
├── backend/                       # Node.js + Express (optional progress sync)
│   ├── server.js
│   ├── routes/
│   └── db.js
├── ai-engine/                     # Python FastAPI (optional behavioural AI)
│   └── main.py
├── wrangler.toml                  # Cloudflare Pages config
├── .env.example
└── README.md
```

---

## Key Features

- **5 financial modules** — Budget, Credit, Scam, Crypto, Invest, Retire (18+ scenarios)
- **3 new scam scenarios** — WhatsApp job offer, instant loan app trap, influencer investment scheme
- **Persistent financial state** — `lifeSavings` and `debtBalance` carry across quests
- **Consequence Visualiser** — animated SVG meters show savings/debt/portfolio impact
- **AUTO-PLAY voice** — scenarios speak automatically; toggle on/off per session
- **STT answers** — say "A", "B", or "C" (or Hindi equivalents) to answer hands-free
- **Accuracy-driven weather** — Money Mountain weather events match your performance
- **Financial Forecast panel** — shows next likely weather event based on accuracy trend
- **Offline bundle** — all scenario data pre-cached with SHA-256 integrity check
- **IndexedDB queue** — offline progress synced when reconnected (500-event cap)
- **Bilingual** — English + Hindi (Devanagari), Sarvam AI translation

---

## Accessibility

- Self-hosted fonts (no Google Fonts dependency — works on 2G)
- ARIA labels on all simulator controls
- Voice-first design — full gameplay without touching the screen
- Offline-first — no network required after first load

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

## Hackathon

Submitted to **Innovate4FinLit** — *Gamifying Financial Literacy for Bharat*
