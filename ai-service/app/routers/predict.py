"""
NammaTraffic AI Service - Predict Router
==========================================
Single and batch traffic demand prediction endpoints.
"""

from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from app.models.predictor import predict_single, predict_batch
from app.models.risk_scorer import classify_risk

import pandas as pd

router = APIRouter(prefix="/predict", tags=["Prediction"])


# ── Request / Response Schemas ────────────────────────────────────────────────

class PredictRequest(BaseModel):
    """
    Request body for a single traffic demand prediction.

    All fields except ``geohash``, ``day``, and ``timestamp`` are optional.
    Missing values are gracefully handled by the feature engineering pipeline.
    """
    geohash: str = Field(..., description="6-character Bengaluru geohash cell")
    day: int = Field(..., ge=1, description="Day index (1-based)")
    timestamp: str = Field(..., description="Time as HH:MM (e.g. '8:30')")
    road_type: Optional[str] = Field(None, alias="roadType", description="Highway | Arterial | Collector | Residential")
    number_of_lanes: Optional[int] = Field(None, alias="numberOfLanes", ge=1)
    large_vehicles: Optional[str] = Field(None, alias="largeVehicles", description="Allowed | Not Allowed")
    landmarks: Optional[str] = Field(None, description="Yes | No")
    temperature: Optional[float] = Field(None, description="Temperature in °C")
    weather: Optional[str] = Field(None, description="Sunny | Rainy | Cloudy | Foggy | Snowy")

    model_config = {"populate_by_name": True}


class PredictResponse(BaseModel):
    """Single prediction response."""
    prediction: float
    risk_level: str
    risk_color: str
    risk_emoji: str
    confidence: str


class BatchPredictResponse(BaseModel):
    """Response wrapper for a single item in batch prediction."""
    geohash: str
    prediction: float
    risk_level: str
    risk_color: str
    risk_emoji: str


# ── Helpers ───────────────────────────────────────────────────────────────────

def _request_to_dict(req: PredictRequest) -> dict:
    """Convert a PredictRequest to the dict format expected by predictor."""
    return {
        "geohash": req.geohash,
        "day": req.day,
        "timestamp": req.timestamp,
        "RoadType": req.road_type,
        "NumberofLanes": req.number_of_lanes,
        "LargeVehicles": req.large_vehicles,
        "Landmarks": req.landmarks,
        "Temperature": req.temperature,
        "Weather": req.weather,
    }


def _demand_to_confidence(demand: float) -> str:
    """Map demand value to a confidence label for the UI."""
    if demand < 0.15 or demand > 0.90:
        return "Very High"
    elif demand < 0.25 or demand > 0.80:
        return "High"
    elif demand < 0.40 or demand > 0.65:
        return "Medium"
    else:
        return "Moderate"


# ── Endpoints ─────────────────────────────────────────────────────────────────

@router.post("/", response_model=PredictResponse, summary="Single Demand Prediction")
async def predict(request: Request, body: PredictRequest) -> PredictResponse:
    """
    Predict traffic demand for a single geohash cell at a given time.

    Returns the predicted demand (0–1), risk classification, and a
    confidence label.
    """
    try:
        model = getattr(request.app.state, "model", None)
        inputs = _request_to_dict(body)
        demand = predict_single(inputs, model=model)
        risk = classify_risk(demand)

        return PredictResponse(
            prediction=round(demand, 6),
            risk_level=risk["risk_level"],
            risk_color=risk["color"],
            risk_emoji=risk["emoji"],
            confidence=_demand_to_confidence(demand),
        )

    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Model not loaded: {exc}. Please train the model first.",
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Prediction error: {exc}")


@router.post("/batch", summary="Batch Demand Prediction")
async def predict_batch_endpoint(
    request: Request, body: list[PredictRequest]
) -> list[BatchPredictResponse]:
    """
    Predict traffic demand for a batch of geohash cells simultaneously.

    Returns an ordered list matching the input order.
    """
    if not body:
        return []

    try:
        model = getattr(request.app.state, "model", None)
        rows = [_request_to_dict(b) for b in body]
        df = pd.DataFrame(rows)
        demands = predict_batch(df, model=model)

        results = []
        for i, b in enumerate(body):
            d = float(demands[i])
            risk = classify_risk(d)
            results.append(
                BatchPredictResponse(
                    geohash=b.geohash,
                    prediction=round(d, 6),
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
        raise HTTPException(status_code=500, detail=f"Batch prediction error: {exc}")
