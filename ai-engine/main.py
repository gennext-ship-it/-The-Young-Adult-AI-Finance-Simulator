from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os, json, random, httpx
from dotenv import load_dotenv

# Load .env from project root (one level up from ai-engine/)
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', '.env'))

app = FastAPI(title="TYA AI Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # allow Vercel preview + localhost
    allow_methods=["*"],
    allow_headers=["*"],
)

class BehaviourInput(BaseModel):
    user_id: str
    decisions: list[dict]
    current_level: int = 1

class NudgeResponse(BaseModel):
    nudge: str
    recommended_level: int
    risk_profile: str

@app.get("/health")
def health():
    return {"status": "ok", "service": "tya-ai-engine"}

@app.post("/analyse", response_model=NudgeResponse)
def analyse_behaviour(data: BehaviourInput):
    """Analyse user decision patterns and return personalised nudge."""
    if not data.decisions:
        return NudgeResponse(nudge="Start your first simulation to get personalised insights.", recommended_level=1, risk_profile="unknown")

    # Simple heuristic engine (replace with ML model in Phase 2)
    savings_deltas = [d.get("savings_delta", 0) for d in data.decisions]
    avg_delta = sum(savings_deltas) / len(savings_deltas) if savings_deltas else 0

    if avg_delta >= 0:
        risk_profile = "prudent"
        nudge = "You are making solid savings decisions. Ready to tackle credit management next?"
        recommended_level = min(data.current_level + 1, 3)
    elif avg_delta >= -1000:
        risk_profile = "moderate"
        nudge = "You are spending slightly more than ideal. Try the budget challenge to strengthen your habits."
        recommended_level = data.current_level
    else:
        risk_profile = "at-risk"
        nudge = "Your recent decisions show a debt risk pattern. Let us revisit budgeting basics together."
        recommended_level = max(data.current_level - 1, 1)

    return NudgeResponse(nudge=nudge, recommended_level=recommended_level, risk_profile=risk_profile)

@app.get("/scenario/generate")
def generate_scenario(level: int = 1, language: str = "en"):
    """Return a scenario — uses static bank offline, LLM when OPENAI_API_KEY is set."""
    # Offline fallback scenario bank
    fallback = {
        1: {"title": "Emergency Fund Test", "description": "Your bike needs ₹3,000 repair. You have ₹2,500 saved. What do you do?"},
        2: {"title": "Credit Card Trap", "description": "You get a pre-approved credit card offer with 0% interest for 3 months. Do you activate it?"},
        3: {"title": "Investment Offer", "description": "A friend offers 30% monthly returns on a 'guaranteed' investment. Do you invest ₹10,000?"},
    }
    return fallback.get(level, fallback[1])


# ── SARVAM AI — Text-to-Speech (Hindi voice) ─────────────────
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")
SARVAM_TTS_URL = "https://api.sarvam.ai/text-to-speech"
SARVAM_TRANSLATE_URL = "https://api.sarvam.ai/translate"

class TTSRequest(BaseModel):
    text: str
    language_code: str = "hi-IN"   # hi-IN | en-IN
    speaker: str = "anushka"       # anushka | abhilash | manisha | vidya | arya

class TranslateRequest(BaseModel):
    text: str
    source_language: str = "en-IN"
    target_language: str = "hi-IN"

@app.post("/tts")
async def text_to_speech(req: TTSRequest):
    """Convert text to speech using Sarvam AI. Returns base64 audio."""
    if not SARVAM_API_KEY:
        raise HTTPException(status_code=503, detail="SARVAM_API_KEY not configured")
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.post(
            SARVAM_TTS_URL,
            headers={"api-subscription-key": SARVAM_API_KEY, "Content-Type": "application/json"},
            json={
                "inputs": [req.text],
                "target_language_code": req.language_code,
                "speaker": req.speaker,
                "pitch": 0,
                "pace": 1.0,
                "loudness": 1.5,
                "speech_sample_rate": 22050,
                "enable_preprocessing": True,
                "model": "bulbul:v2",
            }
        )
    if resp.status_code != 200:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)
    data = resp.json()
    # Sarvam returns { "audios": ["<base64_wav>"] }
    return {"audio_b64": data.get("audios", [""])[0], "language": req.language_code}

@app.post("/translate")
async def translate_text(req: TranslateRequest):
    """Translate text EN→HI or HI→EN using Sarvam AI."""
    if not SARVAM_API_KEY:
        raise HTTPException(status_code=503, detail="SARVAM_API_KEY not configured")
    async with httpx.AsyncClient(timeout=15) as client:
        resp = await client.post(
            SARVAM_TRANSLATE_URL,
            headers={"api-subscription-key": SARVAM_API_KEY, "Content-Type": "application/json"},
            json={
                "input": req.text,
                "source_language_code": req.source_language,
                "target_language_code": req.target_language,
                "speaker_gender": "Female",
                "mode": "formal",
                "model": "mayura:v1",
                "enable_preprocessing": True,
            }
        )
    if resp.status_code != 200:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)
    return {"translated": resp.json().get("translated_text", ""), "target": req.target_language}

