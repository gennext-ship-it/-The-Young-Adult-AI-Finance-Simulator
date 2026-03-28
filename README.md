<div align="center">

# ⚡ THE YOUNG ADULT — AI Finance Simulator

**Real decisions. Real consequences. Works anywhere — even offline.**

[![Live Demo](https://img.shields.io/badge/▶%20LIVE%20DEMO-Cloudflare%20Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white)](https://3b401350.the-young-adult-afs.pages.dev/)
[![GitHub](https://img.shields.io/badge/GitHub-gennext--ship--it-181717?style=for-the-badge&logo=github)](https://github.com/gennext-ship-it/the-young-adult-afs)
[![License: MIT](https://img.shields.io/badge/License-MIT-f5c518?style=for-the-badge)](LICENSE)

**Live:** https://head.the-young-adult-afs.pages.dev
**Repo:** https://github.com/gennext-ship-it/the-young-adult-afs

*Gamified financial literacy for every young Indian — simulation-first, voice-first, offline-first.*

</div>

---

## 🎯 What Is This?

A PWA that teaches financial literacy through **consequence-bearing scenarios** — not passive quizzes. Players make real financial decisions, hear consequences spoken aloud, and watch their savings/debt meters change in real time. Built for young adults (18–30) in India on low-bandwidth connections and low-end Android devices.

---

## 🏗 Three Core Pillars

```
┌──────────────────────┬──────────────────────┬──────────────────────┐
│  📡 OFFLINE-FIRST    │  🔊 VOICE + VISUALS  │  🎮 SIMULATION DEPTH │
│                      │                      │                      │
│  Full PWA after      │  Scenarios auto-     │  Decisions carry     │
│  first load.         │  speak via Sarvam    │  forward. lifeSavings│
│  Service worker +    │  AI TTS. STT for     │  & debtBalance       │
│  IndexedDB queue.    │  hands-free answers. │  persist per quest.  │
└──────────────────────┴──────────────────────┴──────────────────────┘
```

---

## 🔐 Testing Credentials

> **This application does NOT require login or registration.**

Players go through a one-time onboarding (name + track selection) stored locally in the browser. No account, no password, no server authentication needed.

**To start immediately:**
1. Open https://head.the-young-adult-afs.pages.dev
2. Complete the 4-step onboarding (takes ~30 seconds)
3. Select any quest from the Terminal board and play

**To reset and re-do onboarding:** Go to the 📊 INTEL tab → scroll to bottom → click **↺ RESET PROFILE**

**To reset financial state (savings/debt):** Go to 📊 INTEL tab → **↺ NEW GAME — RESET SAVINGS & DEBT**

---

## 🛠 Tech Stack — Dependencies & Versions

### Frontend (client/)

| Package | Version | Purpose |
|---|---|---|
| react | 18.3.1 | UI framework |
| react-dom | 18.3.1 | DOM rendering |
| zustand | 4.5.2 | State management |
| vite | 5.3.0 | Build tool & dev server |
| @vitejs/plugin-react | 4.3.1 | React fast refresh |
| tailwindcss | 3.4.4 | Utility CSS |
| postcss | 8.4.38 | CSS processing |
| autoprefixer | 10.4.19 | CSS vendor prefixes |
| axios | 1.7.2 | HTTP client |
| i18next | 23.11.5 | Internationalisation |
| react-i18next | 14.1.2 | React i18n bindings |
| vitest | 1.6.0 | Unit testing |

### External APIs (no npm install needed)

| Service | Purpose | Fallback |
|---|---|---|
| Sarvam AI TTS (`api.sarvam.ai`) | Hindi text-to-speech (`bulbul:v2`) | Web Speech API |
| Sarvam AI Translate | EN→HI translation (`mayura:v1`) | Original English text |
| Web Speech API (browser-native) | STT + TTS fallback | — |
| Web Audio API (browser-native) | Ambient audio tones | Silent |

### Backend (backend/) — Optional

| Package | Version | Purpose |
|---|---|---|
| express | 4.x | REST API for progress sync |
| better-sqlite3 | 9.x | Local SQLite database |
| cors | 2.x | Cross-origin headers |
| dotenv | 16.x | Environment variables |

### AI Engine (ai-engine/) — Optional

| Package | Version | Purpose |
|---|---|---|
| Python | 3.11+ | Runtime |
| fastapi | 0.110+ | API framework |
| uvicorn | 0.30+ | ASGI server |

### Runtime Requirements

| Tool | Version | Required? |
|---|---|---|
| Node.js | 20 LTS | ✅ Yes (frontend) |
| npm | 10+ | ✅ Yes |
| Python | 3.11+ | Optional (AI engine only) |
| Wrangler CLI | 4+ | Optional (Cloudflare deploy only) |

---

## � Installation — Step by Step

### Step 1 — Clone the repository

```bash
git clone https://github.com/gennext-ship-it/the-young-adult-afs.git
cd the-young-adult-afs
```

### Step 2 — Install frontend dependencies

```bash
cd client
npm install
```

### Step 3 — Configure environment (optional)

```bash
cp ../.env.example .env
```

Edit `client/.env` — only one variable matters for local dev:

```env
# Optional — enables Sarvam AI voice. Falls back to Web Speech API if not set.
VITE_SARVAM_API_KEY=your_sarvam_api_key_here
```

> The app works fully without a Sarvam API key. Voice falls back to the browser's built-in Web Speech API.

### Step 4 — Run locally

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## � Build for Production

```bash
cd client
npm run build
```

This generates `client/dist/` including `offline-bundle.json` (auto-generated by the Vite plugin with SHA-256 checksum).

---

## � Deploy to Cloudflare Pages

```bash
cd client
npm run build
npx wrangler pages deploy dist --project-name the-young-adult-afs
```

---

## 🧪 Run Tests

```bash
cd client
npm run test
# Runs vitest in single-pass mode
```

---

## � Game Modes

| Mode | Description |
|---|---|
| ✈ **TERMINAL** | Quest-based financial decision scenarios — Budget, Credit, Scam, Crypto, Invest, Retire |
| ⛰ **MONEY MOUNTAIN** | Climb 5 levels answering financial questions. Accuracy-driven weather events. |
| ⚡ **FINANCE ARENA** | Warzone-style timed quiz with warrior operators, combo system, world tour victory |
| 📊 **INTEL DASHBOARD** | Longitudinal metrics, live market data, power-up glossary, offline diagnostics |

---

## ✨ Key Features

- **20+ financial scenarios** — Budget, Credit, Scam, Crypto, Invest, Retire
- **3 new scam scenarios** — WhatsApp job offer, instant loan app trap, influencer investment scheme
- **Consequence Visualiser** — animated SVG savings/debt/portfolio meters with before→after snapshot
- **Persistent financial state** — `lifeSavings` and `debtBalance` carry across all quests
- **AUTO-PLAY voice** — scenarios speak automatically via Sarvam AI TTS; toggle on/off
- **STT answers** — say "A", "B", or "C" (or Hindi: पहला / दूसरा / तीसरा) to answer hands-free
- **Accuracy-driven weather** — Money Mountain weather events match your answer accuracy
- **Financial Forecast panel** — predicts next weather event from accuracy trend
- **Offline bundle** — all scenario data pre-cached with SHA-256 integrity check
- **IndexedDB queue** — offline progress synced on reconnect (500-event cap)
- **Bilingual** — English + Hindi, Sarvam AI translation

---

## 📱 Offline Capability

| Feature | Works Offline? |
|---|---|
| All quests and scenarios | ✅ Yes |
| Money Mountain all levels | ✅ Yes |
| Finance Arena | ✅ Yes |
| Intel Dashboard | ✅ Yes |
| Sarvam AI voice | ❌ Needs internet (device TTS used as fallback) |
| Progress sync | ⏳ Queued locally, synced on reconnect |

---

## 🗂 Project Structure

```
the-young-adult-afs/
├── client/                          # React PWA (main app)
│   ├── public/
│   │   ├── sw.js                    # Service worker v5 (offline-first)
│   │   ├── offline-bundle.json      # Auto-generated at build time
│   │   └── fonts/                   # Self-hosted woff2 (works on 2G)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Simulation.jsx       # Quest engine + ConsequenceVisualiser + STT
│   │   │   ├── MoneyMountain.jsx    # Climb game + accuracy-driven weather
│   │   │   ├── FinanceArena.jsx     # Warzone quiz + warrior system
│   │   │   ├── DepartureBoard.jsx   # Quest selection board
│   │   │   ├── FinanceDashboard.jsx # Intel + offline diagnostics + New Game
│   │   │   └── Onboarding.jsx       # 4-step player profile setup
│   │   ├── store/gameStore.js       # Zustand (XP, quests, lifeSavings, voice)
│   │   ├── sarvam.js                # TTS + STT + stopSpeaking + startSTT
│   │   ├── ambientAudio.js          # Web Audio API tones (no audio files)
│   │   ├── offlineBundle.js         # Bundle loader + SHA-256 verifier
│   │   ├── i18n.js                  # EN + HI strings
│   │   └── App.jsx                  # Routing + IndexedDB queue + online/offline
│   ├── scripts/
│   │   └── offline-bundle-plugin.js # Vite plugin → generates offline-bundle.json
│   └── vite.config.js
├── backend/                         # Node.js + Express (optional progress sync)
├── ai-engine/                       # Python FastAPI (optional behavioural AI)
├── wrangler.toml                    # Cloudflare Pages config
├── .env.example                     # Environment variable template
├── LICENSE                          # MIT License
└── README.md
```

---

## 🌐 Environment Variables Reference

| Variable | File | Required | Description |
|---|---|---|---|
| `VITE_SARVAM_API_KEY` | `client/.env` | Optional | Sarvam AI key for TTS + Hindi translation |
| `VITE_APP_VERSION` | `client/.env` | Optional | Version string in offline bundle (default: `1.0.0`) |

---

## 🏆 Hackathon Submission

Submitted to **Innovate4FinLit** — *Gamifying Financial Literacy for Bharat*

Repository access for evaluation: **ncfe.hackathon@ncfe.org.in**

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">

**Built for Bharat. Offline-ready. Voice-first. Consequence-bearing.**

[▶ Try it live](https://head.the-young-adult-afs.pages.dev) · [⭐ Star on GitHub](https://github.com/gennext-ship-it/the-young-adult-afs)

</div>
