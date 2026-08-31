from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


OLLAMA_BASE_URL = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434").rstrip("/")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2")

app = FastAPI(title="FINSHIELD API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AIRequest(BaseModel):
    question: str = Field(default="", max_length=1200)
    context: dict[str, Any] = Field(default_factory=dict)


class AIResponse(BaseModel):
    status: str
    provider: str
    model: str | None = None
    summary: str
    bullets: list[str]
    disclaimer: str
    used_fallback: bool


def ollama_available() -> bool:
    try:
      with urllib.request.urlopen(f"{OLLAMA_BASE_URL}/api/tags", timeout=1.5) as response:
          return response.status == 200
    except Exception:
      return False


def call_ollama(prompt: str) -> str | None:
    payload = json.dumps({"model": OLLAMA_MODEL, "prompt": prompt, "stream": False}).encode("utf-8")
    request = urllib.request.Request(
        f"{OLLAMA_BASE_URL}/api/generate",
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            data = json.loads(response.read().decode("utf-8"))
            text = str(data.get("response", "")).strip()
            return text or None
    except (urllib.error.URLError, TimeoutError, json.JSONDecodeError):
        return None


def fallback(kind: str, question: str, context: dict[str, Any]) -> AIResponse:
    market_count = len(context.get("marketRegions", []))
    company = context.get("company", {}).get("company", "the selected asset")
    pair = context.get("pair", {})
    bullets = {
        "global": [
            f"Based on available demo data, {market_count} regional market baskets are being compared.",
            "India and currency-sensitive assets should be read as illustrative scenarios, not live quotes.",
            "Watch demo signals for dollar movement, oil, China manufacturing, and sector rotation.",
        ],
        "company": [
            f"{company} is evaluated using the supplied demo overview, exposure, positives, negatives, and breakout fields.",
            "Potential impact depends on support/resistance, global exposure, and risk profile.",
            "This does not guarantee price movement or investment returns.",
        ],
        "investment": [
            f"If {pair.get('base', 'USD')}/{pair.get('quote', 'INR')} moves from Rs {pair.get('rate', 'n/a')} to Rs {context.get('futureRate', 'n/a')}, the value changes mechanically.",
            "Fees and conversion costs reduce the illustrative result.",
            "Treat this as scenario education, not a forecast.",
        ],
    }.get(kind, ["Local AI unavailable; deterministic demo fallback used."])
    return AIResponse(
        status="fallback",
        provider="deterministic-demo",
        model=None,
        summary="Local AI unavailable. Showing deterministic demo analysis from supplied FINSHIELD data.",
        bullets=bullets,
        disclaimer="Illustrative scenario based on available demo data. No live market data or guaranteed prediction is used.",
        used_fallback=True,
    )


def ai_response(kind: str, request: AIRequest) -> AIResponse:
    prompt = (
        "You are FINSHIELD's local demo analyst. Analyze only the supplied JSON demo data. "
        "Do not fabricate live market data. Use cautious phrases like illustrative scenario, potential impact, and risk. "
        "Return concise bullet-style guidance.\n\n"
        f"Task: {kind}\nQuestion: {request.question}\nDemo data JSON: {json.dumps(request.context, ensure_ascii=False)}"
    )
    text = call_ollama(prompt)
    if not text:
        return fallback(kind, request.question, request.context)
    bullets = [line.strip(" -•\t") for line in text.splitlines() if line.strip()][:6]
    return AIResponse(
        status="ok",
        provider="ollama",
        model=OLLAMA_MODEL,
        summary=bullets[0] if bullets else text[:240],
        bullets=bullets if bullets else [text],
        disclaimer="Illustrative scenario based on available demo data. No live market data or guaranteed prediction is used.",
        used_fallback=False,
    )


@app.get("/api/v1/health")
def health() -> dict[str, Any]:
    available = ollama_available()
    return {
        "status": "ok",
        "environment": "local-dev",
        "ai_provider_mode": "ollama" if available else "deterministic fallback",
        "ollama_available": available,
        "ollama_base_url": OLLAMA_BASE_URL,
        "ollama_model": OLLAMA_MODEL,
    }


@app.post("/api/v1/ai/global", response_model=AIResponse)
def global_ai(request: AIRequest) -> AIResponse:
    return ai_response("global", request)


@app.post("/api/v1/ai/company", response_model=AIResponse)
def company_ai(request: AIRequest) -> AIResponse:
    return ai_response("company", request)


@app.post("/api/v1/ai/investment", response_model=AIResponse)
def investment_ai(request: AIRequest) -> AIResponse:
    return ai_response("investment", request)


@app.post("/api/v1/safety/message")
def analyze_message(payload: dict[str, Any]) -> dict[str, Any]:
    message = str(payload.get("message", ""))
    risky = any(word in message.lower() for word in ["otp", "password", "urgent", "verify now", "link"])
    return {
        "risk_level": "HIGH" if risky else "LOW",
        "risk_score": 82 if risky else 18,
        "confidence": 86,
        "signals": ["credential or urgency language"] if risky else ["no high-risk demo signal found"],
        "explanation": "Deterministic FINSHIELD safety demo analysis.",
        "recommended_action": "Do not share secrets." if risky else "Continue with normal caution.",
        "is_demo_data": True,
        "data_source": "local backend deterministic demo",
    }


@app.post("/api/v1/safety/url")
def analyze_url(payload: dict[str, Any]) -> dict[str, Any]:
    url = str(payload.get("url", ""))
    valid = url.startswith("http://") or url.startswith("https://")
    risky = any(word in url.lower() for word in ["login", "verify", "free", "bonus"])
    return {
        "is_valid_url": valid,
        "risk_level": "MEDIUM" if risky else "LOW",
        "risk_score": 55 if risky else 15,
        "confidence": 76,
        "evidence": ["sensitive URL wording"] if risky else ["basic URL structure only"],
        "explanation": "Deterministic URL safety demo analysis.",
        "is_demo_data": True,
        "data_source": "local backend deterministic demo",
    }


@app.post("/api/v1/opportunities/recommend")
def recommend_opportunities(payload: dict[str, Any]) -> dict[str, Any]:
    return {
        "opportunities": [
            {
                "title": "Demo neighborhood service idea",
                "fit_score": 78,
                "capital_required": f"Up to Rs {payload.get('budget', 50000)}",
                "difficulty": "Moderate",
                "why_it_fits": "Matches supplied demo budget, location, and skills.",
                "risks": ["Demand uncertainty", "Execution risk"],
                "next_steps": ["Validate demand", "Start small", "Track cash flow"],
                "is_demo_data": True,
                "data_source": "local backend deterministic demo",
            }
        ],
        "is_demo_data": True,
        "data_source": "local backend deterministic demo",
    }


@app.post("/api/v1/investments/compare")
def compare(payload: dict[str, Any]) -> dict[str, Any]:
    options = payload.get("options", [])
    return {
        "comparison": [
            {
                "name": str(option),
                "capital_requirement": payload.get("capital_requirements", {}).get(str(option), "Demo dependent"),
                "risk_category": "Moderate",
                "liquidity": "Varies",
                "time_horizon": "Illustrative",
                "potential_return_range": "Not guaranteed",
                "major_risks": ["Market risk", "Liquidity risk"],
                "suitability_factors": ["Goal fit", "Risk tolerance"],
            }
            for option in options
        ],
        "disclaimer": "Demo comparison only; no guaranteed return.",
    }


@app.get("/api/v1/history")
def history(limit: int = 50) -> dict[str, Any]:
    return {"items": [], "count": 0, "limit": limit}
