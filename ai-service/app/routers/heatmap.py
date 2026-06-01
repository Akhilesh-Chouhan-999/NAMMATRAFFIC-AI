"""
NammaTraffic AI Service - Heatmap Router
==========================================
Generates city-wide demand heatmap data for Bengaluru by predicting demand
across 30 hardcoded representative geohash cells.
"""

from fastapi import APIRouter, HTTPException, Query, Request
from pydantic import BaseModel

import pandas as pd

from app.models.predictor import predict_batch
from app.models.risk_scorer import classify_risk
from app.utils.constants import BENGALURU_GEOHASHES
from app.utils.geohash_utils import decode_geohash

router = APIRouter(prefix="/heatmap", tags=["Heatmap"])


# ── Response Schema ───────────────────────────────────────────────────────────

class HeatmapCell(BaseModel):
    """A single geohash cell for the heatmap layer."""
    geohash: str
    lat: float
    lng: float
    predicted_demand: float
    risk_level: str
    risk_color: str
    risk_emoji: str


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.get("/", response_model=list[HeatmapCell], summary="City-Wide Demand Heatmap")
async def get_heatmap(
    request: Request,
    day: int = Query(1, ge=1, description="Day index (1-based)"),
    timestamp: str = Query("8:00", description="Time as HH:MM"),
) -> list[HeatmapCell]:
    """
    Return predicted traffic demand for ~30 Bengaluru geohash cells.

    Used to render the city-wide demand heatmap on the frontend map.
    Covers key zones including MG Road, Whitefield, Koramangala,
    Electronic City, Hebbal, and more.
    """
    try:
        model = getattr(request.app.state, "model", None)

        # Build batch DataFrame for all geohash cells
        rows = [
            {
                "geohash": gh,
                "day": day,
                "timestamp": timestamp,
                # Use neutral defaults — heatmap is for demand overview
                "RoadType": None,
                "LargeVehicles": None,
                "Landmarks": None,
                "Temperature": None,
                "Weather": None,
            }
            for gh in BENGALURU_GEOHASHES
        ]

        df = pd.DataFrame(rows)
        demands = predict_batch(df, model=model)

        results = []
        for i, gh in enumerate(BENGALURU_GEOHASHES):
            lat, lng = decode_geohash(gh)
            demand = float(demands[i])
            risk = classify_risk(demand)

            results.append(
                HeatmapCell(
                    geohash=gh,
                    lat=lat,
                    lng=lng,
                    predicted_demand=round(demand, 6),
                    risk_level=risk["risk_level"],
                    risk_color=risk["color"],
                    risk_emoji=risk["emoji"],
                )
            )

        return results

    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Model not loaded: {exc}. Please train the model first.",
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Heatmap generation error: {exc}")
