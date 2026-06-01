"""
NammaTraffic AI Service - Explain Router
==========================================
SHAP-based explanation endpoint for individual traffic demand predictions.
"""

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel

from app.models.explainer import explain_prediction
from app.models.predictor import predict_single
from app.routers.predict import PredictRequest, _request_to_dict

router = APIRouter(prefix="/explain", tags=["Explainability"])


# ── Response Schemas ──────────────────────────────────────────────────────────

class SHAPFactor(BaseModel):
    """A single SHAP feature contribution."""
    feature_name: str
    impact_percent: float
    direction: str
    value: float


class ExplainResponse(BaseModel):
    """Full explanation response."""
    prediction: float
    shap_factors: list[SHAPFactor]


# ── Endpoint ──────────────────────────────────────────────────────────────────

@router.post("/", response_model=ExplainResponse, summary="SHAP Explanation")
async def explain(request: Request, body: PredictRequest) -> ExplainResponse:
    """
    Explain a demand prediction using SHAP TreeExplainer.

    Returns the predicted demand value alongside the top 5 feature
    contributions, their directions, and percentage impact.
    """
    try:
        model = getattr(request.app.state, "model", None)

        if model is None:
            from app.models.predictor import load_model
            model = load_model()

        inputs = _request_to_dict(body)

        # ── Parallel compute prediction + SHAP ────────────────────────────────
        demand = predict_single(inputs, model=model)
        shap_factors_raw = explain_prediction(model, inputs, top_n=5)

        shap_factors = [
            SHAPFactor(
                feature_name=f["feature_name"],
                impact_percent=f["impact_percent"],
                direction=f["direction"],
                value=f["value"],
            )
            for f in shap_factors_raw
        ]

        return ExplainResponse(
            prediction=round(demand, 6),
            shap_factors=shap_factors,
        )

    except FileNotFoundError as exc:
        raise HTTPException(
            status_code=503,
            detail=f"Model not loaded: {exc}",
        )
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Explanation error: {exc}")
