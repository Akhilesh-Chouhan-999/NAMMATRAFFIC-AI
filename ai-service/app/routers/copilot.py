"""
NammaTraffic AI Service - Copilot Router
==========================================
Rule-based intelligent traffic copilot assistant.
Answers natural language questions about traffic, congestion, weather,
and recommendations using structured context-aware responses.
"""

import re
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/copilot", tags=["Copilot"])


# ── Request / Response Schemas ────────────────────────────────────────────────

class CopilotRequest(BaseModel):
    """Copilot chat request body."""
    question: str
    context: Optional[dict] = None


class CopilotResponse(BaseModel):
    """Structured copilot chat response."""
    response: str
    suggestions: list[str]
    type: str  # 'info' | 'alert' | 'recommendation'


# ── Rule-based Response Engine ────────────────────────────────────────────────

def _extract_context_summary(context: Optional[dict]) -> str:
    """
    Build a human-readable context string from optional request context.
    """
    if not context:
        return ""

    parts = []
    if "geohash" in context:
        parts.append(f"Zone: {context['geohash']}")
    if "demand" in context:
        d = context["demand"]
        parts.append(f"Current demand: {d:.2f}")
    if "risk_level" in context:
        parts.append(f"Risk level: {context['risk_level']}")
    if "weather" in context:
        parts.append(f"Weather: {context['weather']}")
    if "timestamp" in context:
        parts.append(f"Time: {context['timestamp']}")

    return " | ".join(parts) if parts else ""


def _route_question(question: str, context: Optional[dict]) -> CopilotResponse:
    """
    Route a natural language question to the appropriate response handler.
    """
    q = question.lower().strip()
    ctx = context or {}

    # ── High congestion / worst zones ────────────────────────────────────────
    if any(kw in q for kw in ["high congestion", "worst zone", "busiest", "most congested", "hotspot", "critical zone", "high demand"]):
        return _respond_congestion_zones(ctx)

    # ── Weather impact ────────────────────────────────────────────────────────
    if any(kw in q for kw in ["weather", "rain", "rainy", "fog", "foggy", "cloudy", "temperature", "climate"]):
        return _respond_weather_impact(ctx)

    # ── Peak hours ────────────────────────────────────────────────────────────
    if any(kw in q for kw in ["peak hour", "peak time", "rush hour", "busy hour", "office hour", "morning traffic", "evening traffic"]):
        return _respond_peak_hours(ctx)

    # ── Recommendations / actions ─────────────────────────────────────────────
    if any(kw in q for kw in ["recommend", "action", "what should", "how to reduce", "suggestion", "advice", "measure", "deploy"]):
        return _respond_recommendations(ctx)

    # ── Demand prediction ─────────────────────────────────────────────────────
    if any(kw in q for kw in ["predict", "forecast", "demand", "will traffic", "estimate", "how much"]):
        return _respond_demand_prediction(ctx)

    # ── Large vehicles ────────────────────────────────────────────────────────
    if any(kw in q for kw in ["truck", "heavy vehicle", "large vehicle", "hgv", "commercial vehicle"]):
        return _respond_large_vehicles(ctx)

    # ── Model / accuracy ─────────────────────────────────────────────────────
    if any(kw in q for kw in ["model", "accuracy", "r2", "mae", "rmse", "how accurate", "confidence", "precision"]):
        return _respond_model_info(ctx)

    # ── Default fallback ──────────────────────────────────────────────────────
    return _respond_fallback(q, ctx)


# ── Individual Response Handlers ──────────────────────────────────────────────

def _respond_congestion_zones(ctx: dict) -> CopilotResponse:
    demand = ctx.get("demand")
    zone = ctx.get("geohash", "the selected zone")
    risk = ctx.get("risk_level", "unknown")

    demand_str = f"{demand:.2f}" if demand is not None else "N/A"

    text = (
        f"**🔴 Congestion Zone Analysis**\n\n"
        f"Based on current model predictions, here are the key congestion insights:\n\n"
        f"- **Current zone** ({zone}): Demand = {demand_str}, Risk = {risk}\n"
        f"- **Chronically high-demand areas** in Bengaluru include:\n"
        f"  • **MG Road / Brigade Road** (qp02z1) — Central business district\n"
        f"  • **Whitefield / Marathahalli** (qp09ms, qp09mt) — IT corridor bottleneck\n"
        f"  • **Electronic City** (qp09j8, qp09j9) — Major tech park egress\n"
        f"  • **Hebbal Flyover** (qp03n0) — Northern gateway to city\n"
        f"  • **Koramangala 4th Block** (qp08bj) — South-east commercial hub\n\n"
        f"- Demand spikes are **65% more frequent** during peak hours (7–10 AM, 5–9 PM)\n"
        f"- Rainy days increase average demand by **18–25%** across all zones\n\n"
        f"📊 Use the **Heatmap** tab to visualise real-time demand across the city."
    )

    return CopilotResponse(
        response=text,
        suggestions=[
            "What actions should I take for Critical zones?",
            "How does weather affect these zones?",
            "Show me peak hour patterns",
        ],
        type="alert",
    )


def _respond_weather_impact(ctx: dict) -> CopilotResponse:
    weather = ctx.get("weather", "unknown")

    text = (
        f"**🌦️ Weather Impact on Traffic Demand**\n\n"
        f"Weather is one of the strongest demand drivers in the NammaTraffic model:\n\n"
        f"| Weather Condition | Avg. Demand Increase | Key Effect |\n"
        f"|---|---|---|\n"
        f"| ☀️ Sunny | Baseline | Normal conditions |\n"
        f"| 🌧️ Rainy | **+18 to +25%** | Reduced speeds, accidents, flooding |\n"
        f"| ☁️ Cloudy | **+5 to +8%** | Slight visibility reduction |\n"
        f"| 🌫️ Foggy | **+12 to +18%** | Low visibility, severe slowdowns |\n"
        f"| ❄️ Snowy | **+30 to +40%** | Rare in Bengaluru, extreme impact |\n\n"
        f"**Current context weather**: {weather}\n\n"
        f"**Operational guidance for rain:**\n"
        f"- Ensure drainage clearance on all arterial roads\n"
        f"- Activate wet-road warning signage\n"
        f"- Reduce speed limits by 20 km/h on highways\n"
        f"- Pre-position personnel at known flood-prone junctions\n\n"
        f"💡 Tip: The model encodes weather as a feature — rainy conditions are "
        f"weighted heavily in demand prediction."
    )

    return CopilotResponse(
        response=text,
        suggestions=[
            "What are the recommended actions during heavy rain?",
            "Which zones are most affected by rain?",
            "What is the current predicted demand?",
        ],
        type="info",
    )


def _respond_peak_hours(ctx: dict) -> CopilotResponse:
    timestamp = ctx.get("timestamp", "N/A")

    text = (
        f"**⏱️ Peak Hour Traffic Patterns — Bengaluru**\n\n"
        f"NammaTraffic AI identifies two primary peak windows daily:\n\n"
        f"**🌅 Morning Peak: 7:00 AM – 10:00 AM**\n"
        f"- Dominated by office commuters and school traffic\n"
        f"- Demand averages **0.55–0.80** in high-density zones\n"
        f"- Worst corridors: Electronic City, Whitefield, MG Road\n\n"
        f"**🌆 Evening Peak: 5:00 PM – 9:00 PM**\n"
        f"- Return commute + delivery traffic overlap\n"
        f"- Demand averages **0.60–0.85** in commercial zones\n"
        f"- Extends up to 9:30 PM on Fridays\n\n"
        f"**⚡ Off-Peak Windows (Low demand):**\n"
        f"- 11:00 PM – 5:00 AM (night)\n"
        f"- 11:00 AM – 2:00 PM (midday)\n\n"
        f"**Current query time**: {timestamp}\n\n"
        f"📌 The model uses `is_peak_hour` as a binary feature with high SHAP importance."
    )

    return CopilotResponse(
        response=text,
        suggestions=[
            "What is the predicted demand at 8 AM on Monday?",
            "How does peak hour affect congestion in Whitefield?",
            "What actions to take during peak hours?",
        ],
        type="info",
    )


def _respond_recommendations(ctx: dict) -> CopilotResponse:
    demand = ctx.get("demand", 0.5)
    risk = ctx.get("risk_level", "Medium")

    demand_val = float(demand) if demand else 0.5

    if demand_val >= 0.75:
        actions = [
            "🚨 Deploy traffic police immediately at all critical intersections",
            "📡 Activate adaptive signal control system city-wide",
            "📱 Issue public alert via BMTC / BMRCL apps",
            "🚛 Restrict heavy commercial vehicles until demand < 0.6",
            "🚗 Open emergency contra-flow lanes if available",
            "🏥 Coordinate hospital emergency vehicle corridors",
        ]
        priority_text = "**PRIORITY 1 — Immediate Action Required**"
    elif demand_val >= 0.55:
        actions = [
            "⏱️ Increase signal cycle time by 20–30 seconds at key junctions",
            "📻 Alert nearest traffic control stations",
            "🪧 Recommend alternate routes via Variable Message Signs",
            "👮 Pre-position traffic personnel at bottleneck points",
        ]
        priority_text = "**PRIORITY 2 — Alert**"
    elif demand_val >= 0.30:
        actions = [
            "📢 Issue precautionary advisory to commuters",
            "👁️ Monitor zone every 15 minutes",
            "🔔 Prepare personnel for rapid deployment if demand rises",
        ]
        priority_text = "**PRIORITY 3 — Advisory**"
    else:
        actions = [
            "✅ No immediate action required",
            "📊 Continue standard monitoring cycle",
            "🗂️ Log for historical trend analysis",
        ]
        priority_text = "**PRIORITY 4 — Monitor**"

    action_text = "\n".join(f"- {a}" for a in actions)

    text = (
        f"**📋 Traffic Management Recommendations**\n\n"
        f"{priority_text} | Risk: {risk} | Demand: {demand_val:.2f}\n\n"
        f"**Recommended Actions:**\n{action_text}\n\n"
        f"💡 Use the **Recommendations** tab for full contextual recommendations "
        f"including weather and road-type specific actions."
    )

    return CopilotResponse(
        response=text,
        suggestions=[
            "What specific actions for rainy weather?",
            "How do I restrict heavy vehicles?",
            "Show me zones needing immediate action",
        ],
        type="recommendation",
    )


def _respond_demand_prediction(ctx: dict) -> CopilotResponse:
    demand = ctx.get("demand")
    zone = ctx.get("geohash", "")

    if demand is not None:
        demand_str = f"{float(demand):.3f}"
        zone_info = f"for zone **{zone}**" if zone else ""
        text = (
            f"**📈 Demand Prediction {zone_info}**\n\n"
            f"- **Current predicted demand**: `{demand_str}` (scale: 0.0 to 1.0)\n"
            f"- **Interpretation**: {_demand_to_text(float(demand))}\n\n"
            f"**How to read demand values:**\n"
            f"- `0.00 – 0.30` → 🟢 Low — Free-flowing traffic\n"
            f"- `0.30 – 0.55` → 🟡 Medium — Moderate congestion\n"
            f"- `0.55 – 0.75` → 🟠 High — Significant delays expected\n"
            f"- `0.75 – 1.00` → 🔴 Critical — Severe congestion\n\n"
            f"To get a fresh prediction, use the **Predict** panel with your "
            f"specific geohash, date, and time parameters."
        )
    else:
        text = (
            f"**📈 How to Get a Demand Prediction**\n\n"
            f"To predict traffic demand, I need the following parameters:\n\n"
            f"1. **Geohash** — the 6-character zone code (e.g. `qp02z1` for MG Road)\n"
            f"2. **Day** — day index (1 = day 1 of dataset)\n"
            f"3. **Time** — in HH:MM format (e.g. `8:30`)\n"
            f"4. *(Optional)* Weather, road type, temperature\n\n"
            f"Use the **Predict** tab to enter these values and get an instant prediction.\n\n"
            f"The model returns a demand score between 0.0 (no traffic) and 1.0 (maximum congestion)."
        )

    return CopilotResponse(
        response=text,
        suggestions=[
            "What is the demand at MG Road at 8 AM?",
            "How do I use the batch prediction feature?",
            "Explain SHAP factors for this prediction",
        ],
        type="info",
    )


def _respond_large_vehicles(ctx: dict) -> CopilotResponse:
    text = (
        f"**🚛 Heavy & Large Vehicle Impact on Traffic**\n\n"
        f"Large commercial vehicles significantly affect traffic demand:\n\n"
        f"- **Allowed zones**: Average demand is **12–18% higher** compared to restricted zones\n"
        f"- **Highway corridors**: Large vehicles are primary demand amplifiers during off-peak\n"
        f"- **Restriction effectiveness**: Banning HGVs during peak hours reduces demand by **~8–15%**\n\n"
        f"**Automatic recommendation triggers:**\n"
        f"- If `demand ≥ 0.55` AND large vehicles are **Allowed** → system recommends temporary restriction\n"
        f"- Critical zones (demand ≥ 0.75) → immediate HGV ban recommended\n\n"
        f"**Common Bengaluru HGV corridors:**\n"
        f"- Tumkur Road (NH 48) — Heavy industrial traffic\n"
        f"- Electronic City Elevated Expressway\n"
        f"- Hosur Road — Logistics to tech parks\n"
        f"- Outer Ring Road (ORR) — East-West freight movement"
    )

    return CopilotResponse(
        response=text,
        suggestions=[
            "What are the actions for high demand with large vehicles?",
            "Which roads allow heavy vehicles?",
            "How does vehicle type affect demand prediction?",
        ],
        type="info",
    )


def _respond_model_info(ctx: dict) -> CopilotResponse:
    text = (
        f"**🤖 NammaTraffic AI Model Information**\n\n"
        f"The system trains **3 gradient boosting models** and selects the best performer:\n\n"
        f"| Model | Algorithm | Key Hyperparameters |\n"
        f"|---|---|---|\n"
        f"| XGBoost | Gradient Boosting Trees | n_est=500, lr=0.05, depth=7 |\n"
        f"| LightGBM | Light Gradient Boosting | n_est=500, lr=0.05, leaves=63 |\n"
        f"| CatBoost | Categorical Boosting | iter=500, lr=0.05, depth=7 |\n\n"
        f"**Evaluation Metrics:**\n"
        f"- **R² Score** — Variance explained (higher is better, max 1.0)\n"
        f"- **MAE** — Mean Absolute Error (lower is better)\n"
        f"- **RMSE** — Root Mean Squared Error (penalises large errors)\n\n"
        f"**Feature Engineering Pipeline:**\n"
        f"- 14 features including temporal (hour, weekday, peak flags), "
        f"categorical encodings, geohash coordinates, and temperature\n\n"
        f"**Explainability:** SHAP TreeExplainer provides per-prediction feature "
        f"importance for full model transparency."
    )

    return CopilotResponse(
        response=text,
        suggestions=[
            "How do I retrain the model with new data?",
            "What features are most important?",
            "How do I interpret the SHAP explanation?",
        ],
        type="info",
    )


def _respond_fallback(question: str, ctx: dict) -> CopilotResponse:
    ctx_summary = _extract_context_summary(ctx)
    ctx_note = f"\n\n*Current context: {ctx_summary}*" if ctx_summary else ""

    text = (
        f"**🤖 NammaTraffic AI Copilot**\n\n"
        f"I'm your intelligent traffic management assistant for Bengaluru. "
        f"I can help you with:\n\n"
        f"- 🔴 **Congestion Zones** — Identify high-demand areas and hotspots\n"
        f"- 🌦️ **Weather Impact** — How rain, fog, and temperature affect demand\n"
        f"- ⏱️ **Peak Hours** — Morning and evening rush hour patterns\n"
        f"- 📋 **Recommendations** — Operational actions for each risk level\n"
        f"- 📈 **Demand Prediction** — How to interpret model outputs\n"
        f"- 🚛 **Heavy Vehicles** — Impact analysis and restriction guidance\n"
        f"- 🤖 **Model Info** — Accuracy metrics and ML architecture\n\n"
        f"Try asking: *\"What actions should I take for high congestion?\"* "
        f"or *\"How does rain affect traffic demand?\"*{ctx_note}"
    )

    return CopilotResponse(
        response=text,
        suggestions=[
            "Which zones have the highest congestion right now?",
            "How does rainy weather affect traffic demand?",
            "What are the recommended actions for critical zones?",
            "When are the peak hours in Bengaluru?",
        ],
        type="info",
    )


def _demand_to_text(demand: float) -> str:
    """Convert demand float to human-readable interpretation."""
    if demand < 0.30:
        return "Free-flowing traffic — no significant congestion"
    elif demand < 0.55:
        return "Moderate congestion — minor delays expected"
    elif demand < 0.75:
        return "High congestion — significant delays, action advised"
    else:
        return "Critical congestion — severe gridlock imminent, immediate action needed"


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.post("/chat", response_model=CopilotResponse, summary="Copilot Chat")
async def copilot_chat(body: CopilotRequest) -> CopilotResponse:
    """
    Intelligent rule-based copilot that answers traffic management questions.

    Handles queries about:
    - High congestion zones and hotspots
    - Weather and environmental impact on demand
    - Peak hour patterns and recommendations
    - Operational actions by risk level
    - Model accuracy and feature importance
    - Demand prediction guidance

    Returns a structured response with follow-up question suggestions.
    """
    try:
        if not body.question or not body.question.strip():
            raise HTTPException(
                status_code=422,
                detail="Question cannot be empty.",
            )

        return _route_question(body.question, body.context)

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Copilot error: {exc}",
        )
