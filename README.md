# The Young Adult — AI Finance Simulator
> Gamifying Financial Literacy for Bharat: Interactive Learning through Play

A simulation-first, behavioural AI-powered financial literacy platform for young adults (18–30) in India. Users practice real financial decisions — budgeting, credit, scam detection, investing — in consequence-bearing scenarios, with adaptive nudges and measurable behaviour change.

---

## Tech Stack & Dependencies

### Frontend
| Dependency | Version |
|---|---|
| React | 18.x |
| React Native (mobile) | 0.73.x |
| TypeScript | 5.x |
| Tailwind CSS | 3.x |
| i18next (localisation) | 23.x |

### Backend
| Dependency | Version |
|---|---|
| Node.js | 20.x LTS |
| Express.js | 4.x |
| Python (AI/ML service) | 3.11.x |
| FastAPI | 0.110.x |

### AI / Behavioural Engine
| Dependency | Version |
|---|---|
| scikit-learn | 1.4.x |
| pandas | 2.x |
| OpenAI API (GPT-4o) | latest |

### Database & Storage
| Dependency | Version |
|---|---|
| PostgreSQL | 16.x |
| Redis (session/cache) | 7.x |
| Firebase (offline sync) | 10.x |

### DevOps / Tooling
| Dependency | Version |
|---|---|
| Docker | 24.x |
| Docker Compose | 2.x |
| npm | 10.x |

---

## Prerequisites

Make sure you have the following installed:
- [Node.js 20 LTS](https://nodejs.org/)
- [Python 3.11](https://www.python.org/)
- [Docker & Docker Compose](https://www.docker.com/)
- [Git](https://git-scm.com/)

---

## Installation & Setup

### 1. Clone the repository
```bash
git clone https://github.com/your-org/the-young-adult.git
cd the-young-adult
```

### 2. Set up environment variables
```bash
cp .env.example .env
```
Edit `.env` and fill in:
```
DATABASE_URL=postgresql://postgres:password@localhost:5432/youngadult
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=your_openai_key_here
JWT_SECRET=your_jwt_secret_here
```

### 3. Start infrastructure (DB + Redis) via Docker
```bash
docker-compose up -d postgres redis
```

### 4. Install and run the backend (Node.js)
```bash
cd backend
npm install
npm run migrate        # runs DB migrations
npm run seed           # seeds demo scenarios and users
npm run dev            # starts on http://localhost:4000
```

### 5. Install and run the AI service (Python/FastAPI)
```bash
cd ai-service
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 6. Install and run the frontend (React)
```bash
cd frontend
npm install
npm run dev            # starts on http://localhost:3000
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Running the Full Stack with Docker (Recommended)
```bash
docker-compose up --build
```
This starts all services together. Frontend available at `http://localhost:3000`.

---

## Running Tests
```bash
# Backend unit tests
cd backend && npm run test

# Frontend tests
cd frontend && npm run test -- --run

# AI service tests
cd ai-service && pytest
```

---

## Testing Credentials

Use these dummy accounts to explore the prototype:

| Role | Username / Email | Password | Description |
|---|---|---|---|
| New User | `priya@demo.com` | `Demo@1234` | Onboarding flow, budgeting module |
| Intermediate User | `arjun@demo.com` | `Demo@1234` | Credit + scam simulation unlocked |
| Advanced User | `meera@demo.com` | `Demo@1234` | All modules including tax & investing |
| Admin / Reviewer | `admin@demo.com` | `Admin@5678` | Dashboard with behavioural analytics |

> All accounts are pre-seeded with sample decision history and behavioural data for demo purposes.

---

## Project Structure

```
the-young-adult/
├── frontend/          # React web app
├── backend/           # Node.js + Express API
├── ai-service/        # Python FastAPI — behavioural AI engine
├── mobile/            # React Native app (offline + voice-first)
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Key Features

- Simulation-first learning — consequence-bearing financial scenarios
- Behavioural AI — adapts difficulty and nudges based on observed choices
- Scam simulation engine — evolving phishing and fraud role-play
- Offline & voice-first — downloadable modules for low-bandwidth access
- Longitudinal metrics — tracks savings rate, debt trends, scam-detection accuracy

---

## Accessibility & Localisation

- Voice-first flows supported (Hindi, Tamil, Telugu, Bengali — extensible)
- Offline module download for low-bandwidth environments
- WCAG-informed UI design (manual testing recommended before production)

---

## Hackathon Submission

This project was submitted to **Innovate4FinLit** under the theme:
*Gamifying Financial Literacy for Bharat — Interactive Learning through Play*

---

## License

MIT License — see [LICENSE](LICENSE) for details.
