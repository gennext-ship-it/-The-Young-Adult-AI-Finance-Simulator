# The Young Adult — AI Finance Simulator
## GitHub Repository Structure & README.md

Below is the complete repository scaffold and README you can copy directly into your GitHub repo.

---

## 📁 Recommended Repository Structure

```
the-young-adult/
├── README.md
├── .env.example
├── .gitignore
├── docker-compose.yml
│
├── client/                          # Game Engine / Frontend
│   ├── package.json
│   ├── src/
│   │   ├── scenes/                  # Unity WebGL export OR React game scenes
│   │   │   ├── OnboardingScene/
│   │   │   ├── SimulationScene/
│   │   │   ├── ScamSimScene/
│   │   │   └── DebriefScene/
│   │   ├── components/
│   │   │   ├── VoiceInterface/
│   │   │   ├── ProgressDashboard/
│   │   │   └── EducatorPanel/
│   │   ├── services/
│   │   │   └── api.js
│   │   └── offline/
│   │       └── serviceWorker.js
│   └── public/
│
├── backend/                         # Node.js / Express API Gateway
│   ├── package.json
│   ├── server.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── simulation.js
│   │   ├── scam.js
│   │   ├── behaviour.js
│   │   └── educator.js
│   ├── controllers/
│   ├── middleware/
│   │   ├── auth.middleware.js
│   │   └── rateLimiter.js
│   └── utils/
│
├── ai-engine/                       # Python — LLM Core + Behavioural AI
│   ├── requirements.txt
│   ├── main.py
│   ├── scenario_generator/
│   │   ├── llm_core.py              # Bedrock / LangChain integration
│   │   └── rag_pipeline.py
│   ├── scam_simulator/
│   │   └── adversarial_llm.py
│   ├── behavioural_engine/
│   │   ├── tracker.py
│   │   └── nudge_engine.py
│   └── voice/
│       └── nlp_handler.py
│
├── infrastructure/                  # AWS CDK (IaC)
│   ├── package.json
│   ├── cdk.json
│   └── lib/
│       ├── networking-stack.ts
│       ├── api-stack.ts
│       ├── ai-stack.ts
│       └── database-stack.ts
│
└── docs/
    ├── architecture.png
    ├── process-flow.png
    └── api-reference.md
```

---

## 📄 README.md (Full Content — Copy This Verbatim)

```markdown
# 🎮 The Young Adult — AI Finance Simulator
### Building the Flight Simulator for Finance

> **Innovate4FinLit Game Challenge** | Powered by H2S Network  
> *From Passive Quizzes to Active Simulation.*

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![AWS](https://img.shields.io/badge/Cloud-AWS-orange)](https://aws.amazon.com)
[![Node.js](https://img.shields.io/badge/Node.js-20.x-green)](https://nodejs.org)
[![Python](https://img.shields.io/badge/Python-3.11-blue)](https://python.org)

---

## 📖 Table of Contents

1. [Project Overview](#-project-overview)
2. [Tech Stack & Dependencies](#-tech-stack--dependencies)
3. [Architecture Overview](#-architecture-overview)
4. [Prerequisites](#-prerequisites)
5. [Installation & Local Setup](#-installation--local-setup)
6. [Running the Prototype Locally](#-running-the-prototype-locally)
7. [Testing Credentials](#-testing-credentials)
8. [Environment Variables](#-environment-variables)
9. [AWS Cloud Services](#-aws-cloud-services)
10. [Running Tests](#-running-tests)
11. [Project Team](#-project-team)

---

## 🚀 Project Overview

**The Young Adult** is an AI-driven financial literacy platform that trains
users through **simulation-first learning** — placing young adults (18–30)
into realistic, consequence-bearing financial scenarios rather than passive
quizzes. 

Core pillars:
- **Simulation-First Learning Engine** — LLM-generated infinite scenarios
- **Behavioural AI Personalization** — adapts to observed choices, not
  self-reports
- **Integrated Scam-Simulation Engine** — adversarial LLM plays the scammer
- **Safe Failure Mode** — personalised AI debrief after every wrong decision
- **Offline & Voice-First Access** — NLP + downloadable modules for
  low-bandwidth users

---

## 🛠 Tech Stack & Dependencies

### Frontend / Game Client

| Dependency | Version | Purpose |
|---|---|---|
| React | 18.3.1 | UI framework for game scenes |
| Vite | 5.3.0 | Build tool & dev server |
| Unity WebGL (Export) | 2023.2 LTS | 3D simulation rendering (optional tier) |
| Phaser.js | 3.80.1 | 2D game engine for MVP scenes |
| Workbox | 7.1.0 | Service worker / offline caching |
| Web Speech API | Native | Voice command interface |
| Axios | 1.7.2 | HTTP client |
| Zustand | 4.5.2 | State management |
| Tailwind CSS | 3.4.4 | Styling |

### Backend / API Gateway

| Dependency | Version | Purpose |
|---|---|---|
| Node.js | 20.14.0 LTS | Runtime |
| Express.js | 4.19.2 | REST API framework |
| AWS SDK v3 | 3.596.0 | AWS service integration |
| jsonwebtoken | 9.0.2 | JWT authentication |
| bcryptjs | 2.4.3 | Password hashing |
| express-rate-limit | 7.3.1 | API rate limiting |
| helmet | 7.1.0 | HTTP security headers |
| cors | 2.8.5 | Cross-origin resource sharing |
| dotenv | 16.4.5 | Environment variable management |
| joi | 17.13.1 | Request validation |

### AI Engine (Python)

| Dependency | Version | Purpose |
|---|---|---|
| Python | 3.11.9 | Runtime |
| FastAPI | 0.111.0 | AI microservice API |
| uvicorn | 0.30.1 | ASGI server |
| boto3 | 1.34.144 | AWS Bedrock / S3 / DynamoDB |
| langchain | 0.2.6 | LLM orchestration & RAG pipeline |
| langchain-aws | 0.1.9 | Amazon Bedrock integration |
| langchain-community | 0.2.6 | Vector store utilities |
| faiss-cpu | 1.8.0 | Local vector similarity search |
| pydantic | 2.7.4 | Data validation |
| openai-whisper | 20231117 | Voice-to-text (offline fallback) |
| transformers | 4.41.2 | On-device distilled model support |
| torch | 2.3.1 | Model inference |
| pandas | 2.2.2 | Behavioural data processing |
| numpy | 1.26.4 | Numerical computation |

### Database

| Service | Version / Type | Purpose |
|---|---|---|
| Amazon DynamoDB | Serverless | User state, behavioural history |
| Amazon S3 | — | Offline module storage, assets |
| Amazon ElastiCache (Redis) | 7.x | Session caching, leaderboard |
| SQLite (local) | 3.46.0 | Offline device-side storage |

### Infrastructure (AWS CDK)

| Dependency | Version | Purpose |
|---|---|---|
| aws-cdk-lib | 2.148.0 | Infrastructure as Code |
| constructs | 10.3.0 | CDK construct library |
| TypeScript | 5.4.5 | CDK language |

---

## 🏗 Architecture Overview

```
User Device
    │
    ▼
[ React / Phaser Client ]  ◄──── Offline SW (Workbox) + SQLite
    │
    ▼  HTTPS
[ AWS API Gateway (REST) ]
    │
    ├──► [ Node.js / Express Lambda ]  ──► DynamoDB (user state)
    │                                  ──► ElastiCache (sessions)
    │
    └──► [ Python FastAPI (ECS Fargate) ]
              │
              ├──► Amazon Bedrock (LLM Core — Claude / Llama)
              │         └── RAG Pipeline (S3 + FAISS)
              │
              ├──► Adversarial LLM (Scam Simulator)
              │
              ├──► Behavioural Engine (DynamoDB reads/writes)
              │
              └──► Voice NLP (Whisper / Amazon Transcribe)

Dynamic Difficulty Adjustment feedback loop:
Behavioural DB ──► LLM Core ──► Game Engine (via API Gateway)
```

---

## ✅ Prerequisites

Ensure the following are installed on your local machine before proceeding:

- **Node.js** `v20.14.0 LTS` — [Download](https://nodejs.org)
- **Python** `3.11.9` — [Download](https://python.org)
- **Docker Desktop** `v26+` — [Download](https://www.docker.com/products/docker-desktop)
- **AWS CLI** `v2.17+` — [Install Guide](https://docs.aws.amazon.com/cli/latest/userguide/install-cliv2.html)
- **Git** `v2.45+`

Optional (for full AWS deployment):
- AWS Account with programmatic access (IAM user with required permissions)
- AWS CDK CLI: `npm install -g aws-cdk@2.148.0`

---

## 📦 Installation & Local Setup

### Step 1 — Clone the Repository

```bash
git clone https://github.com/<your-username>/the-young-adult.git
cd the-young-adult
```

### Step 2 — Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env
```

Open `.env` and fill in the required values. For local development,
the defaults below work out of the box with Docker Compose.
See the [Environment Variables](#-environment-variables) section for
full reference.

### Step 3 — Install All Dependencies

```bash
# Install backend dependencies
cd backend
npm install
cd ..

# Install frontend dependencies
cd client
npm install
cd ..

# Install Python AI engine dependencies
cd ai-engine
python -m venv venv

# On macOS/Linux:
source venv/bin/activate

# On Windows:
.\venv\Scripts\activate

pip install -r requirements.txt
cd ..

# Install CDK infrastructure dependencies (optional)
cd infrastructure
npm install
cd ..
```

### Step 4 — Start Local Infrastructure (Docker)

This spins up Redis and a local DynamoDB instance:

```bash
docker-compose up -d
```

Verify containers are running:

```bash
docker-compose ps
# Expected: dynamodb-local (port 8000), redis (port 6379)
```

### Step 5 — Seed the Local Database

```bash
cd backend
npm run db:seed
```

This creates the required DynamoDB tables locally and inserts
demo user accounts and sample simulation scenarios.

---

## ▶️ Running the Prototype Locally

Open **three separate terminal windows**:

### Terminal 1 — Start the Backend API

```bash
cd backend
npm run dev
# Server running at: http://localhost:4000
# Health check: http://localhost:4000/health
```

### Terminal 2 — Start the AI Engine

```bash
cd ai-engine
source venv/bin/activate   # or .\venv\Scripts\activate on Windows
uvicorn main:app --reload --port 8001
# AI service running at: http://localhost:8001
# Docs available at:     http://localhost:8001/docs
```

### Terminal 3 — Start the Frontend Client

```bash
cd client
npm run dev
# App running at: http://localhost:5173
```

Open your browser and navigate to **http://localhost:5173**

---

## 🔐 Testing Credentials

The following dummy accounts are created by the seed script.
Use these to explore different user flows without registering.

> ⚠️ These credentials are for **local development only**.
> Do not use in a production environment.

### Young Adult (Player) Accounts

| Role | Email | Password | Profile Notes |
|---|---|---|---|
| New User | `player.new@tya.dev` | `TestPass@123` | Zero history, starts at Level 1 |
| Intermediate User | `player.mid@tya.dev` | `TestPass@123` | Has savings history, currently in Level 2 (Credit Mastery) |
| Advanced User | `player.pro@tya.dev` | `TestPass@123` | High savings rate, completed Levels 1–2, in Fraud Resilience module |
| At-Risk User | `player.debt@tya.dev` | `TestPass@123` | High debt cycle frequency, AI nudges active |

### Educator / Partner Accounts

| Role | Email | Password | Access Level |
|---|---|---|---|
| Teacher | `educator@tya.dev` | `EduPass@456` | View anonymised trends, assign challenges |
| NGO Partner | `ngo@tya.dev` | `NgoPass@456` | Group dashboard access |
| Admin | `admin@tya.dev` | `AdminPass@789` | Full platform access |

### Demo API Keys (Local Only)

```
# Include in request header:  x-api-key: <value>

Player API Key:    tya_dev_player_abc123xyz
Educator API Key:  tya_dev_edu_def456uvw
Admin API Key:     tya_dev_admin_ghi789rst
```

---

## 🌐 Environment Variables

Create a `.env` file in the root directory. The `.env.example` file
below contains all required variables:

```dotenv
# ─────────────────────────────────────────
# Application
# ─────────────────────────────────────────
NODE_ENV=development
PORT=4000
CLIENT_URL=http://localhost:5173

# ─────────────────────────────────────────
# JWT Authentication
# ─────────────────────────────────────────
JWT_SECRET=local_dev_secret_change_in_prod
JWT_EXPIRES_IN=7d

# ─────────────────────────────────────────
# AWS Configuration (local uses mock)
# ─────────────────────────────────────────
AWS_REGION=ap-south-1
AWS_ACCESS_KEY_ID=local_mock_key
AWS_SECRET_ACCESS_KEY=local_mock_secret

# ─────────────────────────────────────────
# DynamoDB (local Docker instance)
# ─────────────────────────────────────────
DYNAMODB_ENDPOINT=http://localhost:8000
DYNAMODB_TABLE_USERS=tya_users
DYNAMODB_TABLE_SESSIONS=tya_sessions
DYNAMODB_TABLE_BEHAVIOURS=tya_behaviours
DYNAMODB_TABLE_SCENARIOS=tya_scenarios

# ─────────────────────────────────────────
# Redis / ElastiCache (local Docker instance)
# ─────────────────────────────────────────
REDIS_URL=redis://localhost:6379

# ─────────────────────────────────────────
# AI Engine
# ─────────────────────────────────────────
AI_ENGINE_URL=http://localhost:8001
AI_
\<Streaming stoppped because the conversation grew too long for this model\>

ENGINE_SECRET=local_ai_secret_dev

# ─────────────────────────────────────────
# Offline Mode
# ─────────────────────────────────────────
OFFLINE_MODE_ENABLED=true
OFFLINE_BUNDLE_PATH=./client/public/offline-bundles
```

---

## 📶 Offline Functionality — How the Prototype Works Without High-Speed Internet

The prototype is designed to remain fully functional in low-bandwidth and no-connectivity environments. This is a core requirement for reaching underserved young adults across Bharat.

### What works offline

| Feature | Offline Mechanism |
|---|---|
| Simulation scenarios (Levels 1–2) | Pre-bundled JSON scenario packs downloaded on first launch |
| Decision engine & consequence logic | Runs entirely client-side in JavaScript (no server call needed) |
| Behavioural tracking | Stored locally in SQLite (browser: IndexedDB) and synced when online |
| Voice interface | OpenAI Whisper (distilled, on-device model) handles speech-to-text locally |
| Debrief & nudge content | Cached via Workbox service worker on first load |
| User progress & scores | Persisted in SQLite / IndexedDB, merged with cloud on reconnect |

### What requires connectivity (gracefully degraded)

| Feature | Degraded behaviour when offline |
|---|---|
| LLM-generated dynamic scenarios (Level 3+) | Falls back to pre-cached scenario bank |
| Scam simulation adversarial LLM | Uses static scam script library bundled at install |
| Leaderboard & social features | Hidden until reconnected |
| Behavioural sync to cloud | Queued locally, auto-synced on next connection |

### How to test offline mode locally

1. Open the app at `http://localhost:5173` and let it fully load once (this triggers the service worker cache)
2. In Chrome DevTools → Network tab → set throttling to **Offline**
3. Refresh the page — the app loads from cache
4. Complete a simulation scenario — all decisions, consequences, and debrief work without any network calls
5. Reconnect and observe the behavioural data sync in the backend logs

---

## 🚀 Prototype to Mass Adoption — Realistic Scaling Roadmap

This section outlines a clear, phased path from the current prototype to a production-grade platform serving millions of young adults across India.

### Phase 1 — Validated Prototype (Current, 0–3 months)

- Single web app with 2 simulation modules: Budgeting and Credit
- Hardcoded scenario bank (50–100 scenarios)
- Basic behavioural tracking (local SQLite)
- 3 language packs: Hindi, English, Tamil
- Offline-first PWA with service worker caching
- Target: 100–500 pilot users via NGO or college partner

Key milestone: Demonstrate measurable behaviour change (savings rate improvement) in pilot cohort.

### Phase 2 — Product-Market Fit (3–9 months)

- Add Scam Simulation module and voice-first interface
- Replace hardcoded scenarios with LLM-generated dynamic scenarios (Amazon Bedrock)
- Behavioural AI engine goes live — adaptive difficulty and personalised nudges
- Educator dashboard for teachers and NGO partners
- Android APK release (React Native) for low-end devices (2GB RAM target)
- Expand to 5 languages (add Telugu, Bengali, Marathi)
- Target: 10,000 active users, 3–5 institutional partners

Key milestone: Partner with 1 NBFC or fintech for contextual credit literacy integration.

### Phase 3 — Scale Infrastructure (9–18 months)

- Migrate to serverless-first AWS architecture (Lambda, DynamoDB, Bedrock) for cost-efficient scaling
- Introduce offline module download packs (50MB bundles) for feature phone / low-storage devices
- On-device distilled AI model (DistilBERT / Phi-3 Mini) for fully offline behavioural nudges
- WhatsApp / SMS delivery channel for users without smartphones
- API integrations with financial service providers for real-world action prompts (e.g., open a savings account after completing Level 1)
- Target: 500,000 users, national NGO partnerships, state government pilots

Key milestone: Publish longitudinal impact data (6-month cohort study) to attract institutional funding.

### Phase 4 — Mass Adoption (18–36 months)

- Full regional language coverage (22 scheduled languages)
- BNPL / UPI / credit bureau data integration (with consent) for hyper-personalised scenarios
- B2B2C model: white-label platform for banks, NBFCs, and government financial inclusion programmes
- Offline-first Android Go build targeting ₹5,000–₹8,000 devices
- Partnerships with PMJDY, DigiShala, and state skill development missions
- Target: 5 million users, self-sustaining via B2B licensing revenue

### Key Technical Decisions for Scale

| Challenge | Solution |
|---|---|
| LLM cost at scale | Cache frequent scenario outputs; use smaller fine-tuned models for common flows |
| Low-end device support | Progressive Web App + Android Go build; strip 3D assets for Tier 3 devices |
| Language diversity | i18next + community-contributed translation pipeline; voice TTS per locale |
| Data privacy (behavioural data) | On-device processing first; anonymised aggregates only sent to cloud |
| Fraud simulation staying current | Quarterly adversarial LLM retraining on new scam patterns from RBI/CERT-In advisories |
| Connectivity gaps | Sync queue with conflict resolution; delta sync (only changed records) to minimise data use |

---

## 👥 Project Team

| Name | Role |
|---|---|
| [Your Name] | Product Lead & AI Architecture |
| [Team Member 2] | Frontend / Game Development |
| [Team Member 3] | Backend & Infrastructure |
| [Team Member 4] | Behavioural Research & Content |

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

*Submitted to Innovate4FinLit | H2S Network | March 2026*
