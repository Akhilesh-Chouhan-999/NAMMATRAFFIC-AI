"""
NammaTraffic AI Service - SHAP Explainer
==========================================
Provides model-agnostic SHAP-based explanations for individual predictions,
surfacing the top contributing features in human-readable format.
"""

from typing import Any

import numpy as np
import pandas as pd
import shap

from app.features.engineer import engineer_features, FEATURE_COLS

# ── Human-readable feature name map ───────────────────────────────────────────
_FEATURE_DISPLAY_NAMES: dict[str, str] = {
    "hour": "Hour of Day",
    "minute": "Minute of Hour",
    "weekday": "Day of Week",
    "is_weekend": "Weekend Flag",
    "is_peak_hour": "Peak Hour",
    "is_night": "Night Time",
    "weather_enc": "Weather Condition",
    "road_type_enc": "Road Type",
    "large_vehicles_enc": "Large Vehicles",
    "landmarks_enc": "Landmark Nearby",
    "Temperature": "Temperature (°C)",
    "day": "Day Number",
    "lat": "Latitude",
    "lng": "Longitude",
}


def explain_prediction(
    model: Any,
    inputs_dict: dict,
    top_n: int = 5,
) -> list[dict]:
    """
    Generate SHAP-based feature importance explanations for a single prediction.

    Parameters
    ----------
    model : Any
        A trained tree-based model (XGBoost, LightGBM, CatBoost).
    inputs_dict : dict
        Raw input fields (same format as the predict API request body).
    top_n : int
        Number of top features to return (default: 5).

    Returns
    -------
    list[dict]
        List of dicts, each containing:
        - ``feature``       : raw feature column name
        - ``feature_name``  : human-readable display name
        - ``value``         : actual feature value used in prediction
        - ``impact_percent``: absolute contribution as % of total SHAP magnitude
        - ``direction``     : ``'positive'`` (increases demand) or ``'negative'``
    """
    from app.models.predictor import _normalise_inputs  # avoid circular import

    # ── Prepare feature row ──────────────────────────────────────────────────
    input_row = _normalise_inputs(inputs_dict)
    df = pd.DataFrame([input_row])
    df = engineer_features(df)

    for col in FEATURE_COLS:
        if col not in df.columns:
            df[col] = 0

    X = df[FEATURE_COLS].astype(float)

    # ── Compute SHAP values ───────────────────────────────────────────────────
    try:
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(X)

        # For multi-output models (e.g. some LGBM configs), take first output
        if isinstance(shap_values, list):
            shap_values = shap_values[0]

        shap_row = np.array(shap_values[0], dtype=float)

    except Exception as exc:
        # Fallback: return uniform feature importances if SHAP fails
        shap_row = np.ones(len(FEATURE_COLS)) / len(FEATURE_COLS)

    # ── Compute impact percentages ────────────────────────────────────────────
    total_abs = float(np.sum(np.abs(shap_row)))
    if total_abs == 0:
        total_abs = 1.0  # avoid division by zero

    feature_values = X.iloc[0].to_dict()

    impacts = []
    for i, feat in enumerate(FEATURE_COLS):
        sv = float(shap_row[i])
        impacts.append(
            {
                "feature": feat,
                "feature_name": _FEATURE_DISPLAY_NAMES.get(feat, feat),
                "value": round(float(feature_values.get(feat, 0)), 4),
                "shap_value": sv,
                "impact_percent": round(abs(sv) / total_abs * 100, 2),
                "direction": "positive" if sv >= 0 else "negative",
            }
        )

    # Sort by absolute impact descending, return top_n
    impacts.sort(key=lambda x: x["impact_percent"], reverse=True)
    top_impacts = impacts[:top_n]

    # Remove internal shap_value field before returning
    for item in top_impacts:
        item.pop("shap_value", None)

    return top_impacts
