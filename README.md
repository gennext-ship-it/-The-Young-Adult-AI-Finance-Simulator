<div align="center">

# ⚡ THE YOUNG ADULT
### AI Finance Simulator

**Real decisions. Real consequences. Works anywhere — even offline.**

[![Live Demo](https://img.shields.io/badge/▶%20LIVE%20DEMO-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://head.the-young-adult-afs.pages.dev)
[![GitHub](https://img.shields.io/badge/GitHub-gennext--ship--it-181717?style=for-the-badge&logo=github)](https://github.com/gennext-ship-it/the-young-adult-afs)
[![License: MIT](https://img.shields.io/badge/License-MIT-f5c518?style=for-the-badge)](LICENSE)
[![Deploy: Cloudflare](https://img.shields.io/badge/Deploy-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare)](https://dash.cloudflare.com)

---

*Gamified financial literacy for every young Indian — simulation-first, voice-first, offline-first.*

</div>

---

## 🎯 Mission Briefing

**The Young Adult** is a PWA that teaches financial literacy through **consequence-bearing scenarios** — not passive quizzes. Players make real financial decisions across 6 modules, hear the consequences spoken aloud, and watch their savings/debt meters change in real time.

Built for young adults (18–30) in India on **low-bandwidth connections and low-end Android devices**.

---

## 🏗 Three Core Pillars

```
┌─────────────────────────────────────────────────────────────────┐
│  📡 OFFLINE-FIRST      │  🔊 VOICE + VISUALS   │  🎮 SIMULATION  │
│                        │                       │                 │
│  Full PWA after first  │  Scenarios auto-speak │  Decisions carry│
│  load. Service worker  │  via Sarvam AI TTS.   │  forward across │
│  pre-caches all data.  │  STT hands-free mode. │  quests. Meters │
│  IndexedDB sync queue. │  Ambient audio chimes.│  show impact.   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎮 Game Modes

| Mode | Description |
|------|-------------|
| ✈ **TERMINAL** | Quest-based financial decision scenarios — Budget, Credit, Scam, Crypto, Invest, Retire |
| ⛰ **MONEY MOUNTAIN** | Climb 5 levels answering financial questions. Accuracy-driven weather events. |
| ⚡ **FINANCE ARENA** | Warzone-style timed quiz with warrior operators, combo system, and world tour victory |
| 📊 **INTEL DASHBOARD** | Longitudinal metrics, live market data, power-up glossary, offline diagnostics |

---

## 🛠 Tech Stack

```
Frontend    →  React 18 · Vite · Zustand · Tailwind CSS
Voice       →  Sarvam AI TTS/Translate (bulbul:v2) · Web Speech API fallback
Offline     →  Service Worker (Cache API) · IndexedDB · offline-bundle.json
Audio       →  Web Audio API (synthesised tones — zero audio files)
Deploy      →  Cloudflare Pages · Wrangler CLI
```

---

## ✨ Key Features

- **20+ financial scenarios** across 6 modules including 3 new scam scenarios
  - WhatsApp job offer fraud
  - Instant loan app data trap
  - Influencer investment scheme
- **Consequence Visualiser** — animated SVG savings / debt / portfolio meters
- **Persistent financial state** — `lifeSavings` and `debtBalance` carry across quests
- **AUTO-PLAY voice** — scenarios speak automatically; toggle on/off
- **STT answers** — say "A", "B", or "C" (or Hindi: पहला / दूसरा / तीसरा)
- **Accuracy-driven weather** — Money Mountain events match your performance
- **Financial Forecast panel** — predicts next weather event from accuracy trend
- **Offline bundle** — all data pre-cached with SHA-256 integrity check
- **IndexedDB queue** — offline progress synced on reconnect (500-event cap)
- **Bilingual** — English + Hindi, Sarvam AI translation

---

## 🚀 Quick Start

```bash
# Clone
git clone https://github.com/gennext-ship-it/the-young-adult-afs.git
cd the-young-adult-afs/client

# Install
npm install

# Run (no API key needed — voice falls back to Web Speech API)
npm run dev
# → http://localhost:5173
```

**Optional — enable Sarvam AI voice:**
```bash
echo "VITE_SARVAM_API_KEY=your_key_here" > .env
```

---

## 📦 Build + Deploy

```bash
cd client
npm run build
# Generates dist/ + offline-bundle.json with SHA-256 checksum

npx wrangler pages deploy dist --project-name the-young-adult-afs
```

---

## 🗂 Project Structure

```
the-young-adult-afs/
│
├── client/                          # React PWA
│   ├── public/
│   │   ├── sw.js                    # Service worker v5 (offline-first)
│   │   ├── offline-bundle.json      # Auto-generated at build time
│   │   └── fonts/                   # Self-hosted woff2 (works on 2G)
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── Simulation.jsx       # Quest engine + ConsequenceVisualiser + STT
│   │   │   ├── MoneyMountain.jsx    # Climb game + accuracy weather
│   │   │   ├── FinanceArena.jsx     # Warzone quiz + warriors
│   │   │   ├── DepartureBoard.jsx   # Quest board
│   │   │   ├── FinanceDashboard.jsx # Intel + offline diagnostics
│   │   │   └── Onboarding.jsx       # 4-step player setup
│   │   │
│   │   ├── store/gameStore.js       # Zustand (XP · quests · lifeSavings · voice)
│   │   ├── sarvam.js                # TTS · STT · stopSpeaking · startSTT
│   │   ├── ambientAudio.js          # Web Audio API tones
│   │   ├── offlineBundle.js         # SHA-256 bundle verifier
│   │   ├── i18n.js                  # EN + HI strings
│   │   └── App.jsx                  # Routing · IndexedDB · online/offline
│   │
│   └── scripts/
│       └── offline-bundle-plugin.js # Vite plugin → offline-bundle.json
│
├── backend/                         # Node.js + Express (optional sync)
├── ai-engine/                       # Python FastAPI (optional AI)
├── wrangler.toml
├── .env.example
├── LICENSE
└── README.md
```

---

## 🌐 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_SARVAM_API_KEY` | Optional | Sarvam AI key for TTS + Hindi translation. Falls back to Web Speech API. |
| `VITE_APP_VERSION` | Optional | Version string in offline bundle. Defaults to `1.0.0`. |

Copy `.env.example` → `client/.env`

---

## 📱 Offline Capability

| Feature | Offline? |
|---|---|
| All quests and scenarios | ✅ Yes |
| Money Mountain all levels | ✅ Yes |
| Finance Arena | ✅ Yes |
| Intel Dashboard | ✅ Yes |
| Sarvam AI voice | ❌ Needs internet (device TTS used as fallback) |
| Progress sync | ⏳ Queued locally, synced on reconnect |

---

## 🏆 Hackathon

Submitted to **Innovate4FinLit** — *Gamifying Financial Literacy for Bharat*

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built for Bharat. Offline-ready. Voice-first. Consequence-bearing.**

[▶ Try it live](https://head.the-young-adult-afs.pages.dev) · [⭐ Star on GitHub](https://github.com/gennext-ship-it/the-young-adult-afs)

</div>
