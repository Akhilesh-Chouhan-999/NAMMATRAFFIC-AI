"""
NammaTraffic AI Service - Recommend Router
===========================================
Operational recommendation endpoint driven by the recommendation engine.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.models.recommender import generate_recommendations

router = APIRouter(prefix="/recommend", tags=["Recommendations"])


# ── Request Schema ────────────────────────────────────────────────────────────

class RecommendRequest(BaseModel):
    """Request body for generating traffic management recommendations."""
    demand: float = Field(..., ge=0.0, le=1.0, description="Predicted traffic demand [0, 1]")
    weather: str = Field("Sunny", description="Current weather condition")
    road_type: str = Field("Arterial", alias="roadType", description="Type of road")
    large_vehicles: str = Field("Not Allowed", alias="largeVehicles", description="Large vehicle policy")
    is_peak_hour: int = Field(0, ge=0, le=1, alias="isPeakHour", description="1 if peak hour")

    model_config = {"populate_by_name": True}


# ── Response Schema ───────────────────────────────────────────────────────────

class RecommendResponse(BaseModel):
    """Structured recommendation output."""
    risk_level: str
    actions: list[str]
    priority: int
    estimated_relief_percent: float


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.post(
    "/",
    response_model=RecommendResponse,
    summary="Generate Traffic Management Recommendations",
)
async def recommend(body: RecommendRequest) -> RecommendResponse:
    """
    Generate contextual traffic management recommendations based on demand,
    weather, road type, vehicle policy, and time-of-day context.

    Priority levels:
    - **1** = Immediate Action (Critical)
    - **2** = Alert (High)
    - **3** = Advisory (Medium)
    - **4** = Monitor (Low)
    """
    try:
        result = generate_recommendations(
            demand=body.demand,
            weather=body.weather,
            road_type=body.road_type,
            large_vehicles=body.large_vehicles,
            is_peak_hour=body.is_peak_hour,
        )

        return RecommendResponse(**result)

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"Recommendation generation error: {exc}",
        )
