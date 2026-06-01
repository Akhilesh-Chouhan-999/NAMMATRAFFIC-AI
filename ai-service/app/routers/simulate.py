"""
NammaTraffic AI Service - Simulate Router
==========================================
What-if simulation endpoint: compare baseline vs modified traffic conditions
and surface the demand delta with a plain-English insight.
"""

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app.models.predictor import predict_single
from app.models.risk_scorer import classify_risk
from app.routers.predict import PredictRequest, _request_to_dict

router = APIRouter(prefix="/simulate", tags=["Simulation"])


# ── Request / Response Schemas ────────────────────────────────────────────────

class SimulateRequest(BaseModel):
    """Simulation request body with baseline and modified scenarios."""
    baseline: PredictRequest
    modified: PredictRequest


class SimulateResponse(BaseModel):
    """Simulation comparison result."""
    baseline_demand: float
    simulated_demand: float
    delta_percent: float
    delta_absolute: float
    insight_text: str
    risk_baseline: str
    risk_simulated: str
    risk_color_baseline: str
    risk_color_simulated: str


# ── Helpers ───────────────────────────────────────────────────────────────────

def _generate_insight(
    baseline_demand: float,
    simulated_demand: float,
    delta_percent: float,
    baseline_body: PredictRequest,
    modified_body: PredictRequest,
) -> str:
    """
    Produce a plain-English explanation of the demand change between scenarios.
    """
    direction = "increased" if simulated_demand > baseline_demand else "decreased"
    magnitude = abs(delta_percent)

    # Determine primary driver of change
    drivers = []

    if baseline_body.weather != modified_body.weather:
        drivers.append(
            f"weather changed from {baseline_body.weather or 'unknown'} "
            f"to {modified_body.weather or 'unknown'}"
        )

    if baseline_body.road_type != modified_body.road_type:
        drivers.append(
            f"road type changed from {baseline_body.road_type or 'unknown'} "
            f"to {modified_body.road_type or 'unknown'}"
        )

    if baseline_body.large_vehicles != modified_body.large_vehicles:
        drivers.append(
            f"large vehicle policy changed from "
            f"'{baseline_body.large_vehicles or 'unknown'}' "
            f"to '{modified_body.large_vehicles or 'unknown'}'"
        )

    if baseline_body.timestamp != modified_body.timestamp:
        drivers.append(
            f"time shifted from {baseline_body.timestamp} "
            f"to {modified_body.timestamp}"
        )

    if not drivers:
        drivers.append("operational parameters were modified")

    driver_text = "; and ".join(drivers)

    if magnitude < 2:
        severity = "negligible"
    elif magnitude < 10:
        severity = "minor"
    elif magnitude < 25:
        severity = "moderate"
    else:
        severity = "significant"

    return (
        f"Traffic demand {direction} by {magnitude:.1f}% "
        f"({baseline_demand:.3f} → {simulated_demand:.3f}) — "
        f"a {severity} change — primarily because {driver_text}. "
        f"{'This may lead to increased congestion and longer travel times.' if simulated_demand > 0.55 else 'Traffic conditions are expected to remain manageable.'}"
    )


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.post("/", response_model=SimulateResponse, summary="What-If Simulation")
async def simulate(request: Request, body: SimulateRequest) -> SimulateResponse:
    """
    Compare two traffic scenarios and return the predicted demand delta.

    Useful for analysing the impact of policy changes, weather shifts,
    or time-of-day variations.
    """
    try:
        model = getattr(request.app.state, "model", None)

        baseline_inputs = _request_to_dict(body.baseline)
        modified_inputs = _request_to_dict(body.modified)

        baseline_demand = predict_single(baseline_inputs, model=model)
        simulated_demand = predict_single(modified_inputs, model=model)

        delta_absolute = simulated_demand - baseline_demand
        delta_percent = (
            (delta_absolute / baseline_demand * 100)
            if baseline_demand > 0
            else 0.0
        )

        risk_baseline = classify_risk(baseline_demand)
        risk_simulated = classify_risk(simulated_demand)

        insight = _generate_insight(
            baseline_demand,
            simulated_demand,
            delta_percent,
            body.baseline,
            body.modified,
        )

        return SimulateResponse(
            baseline_demand=round(baseline_demand, 6),
            simulated_demand=round(simulated_demand, 6),
            delta_percent=round(delta_percent, 2),
            delta_absolute=round(delta_absolute, 6),
            insight_text=insight,
            risk_baseline=risk_baseline["risk_level"],
            risk_simulated=risk_simulated["risk_level"],
            risk_color_baseline=risk_baseline["color"],
            risk_color_simulated=risk_simulated["color"],
        )

    except FileNotFoundError as exc:
        raise HTTPException(status_code=503, detail=f"Model not loaded: {exc}")
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Simulation error: {exc}")
