"""
NammaTraffic AI Service - Model Predictor
==========================================
Handles loading persisted ML models and running single/batch predictions.
Bridges raw API inputs → feature engineering → model inference → output.
"""

import json
import os
from pathlib import Path
from typing import Any, Optional

import joblib
import numpy as np
import pandas as pd

from app.features.engineer import engineer_features, FEATURE_COLS

# ── Path resolution ────────────────────────────────────────────────────────────
_SERVICE_ROOT = Path(__file__).resolve().parents[2]  # ai-service/
_MODELS_DIR = _SERVICE_ROOT / "saved_models"


def _models_dir() -> Path:
    """Return the saved_models directory path, creating it if needed."""
    _MODELS_DIR.mkdir(parents=True, exist_ok=True)
    return _MODELS_DIR


def load_model(model_filename: str = "best_model.pkl") -> Any:
    """
    Load a persisted scikit-learn compatible model from ``saved_models/``.

    Parameters
    ----------
    model_filename : str
        Filename of the model pickle (default: ``best_model.pkl``).

    Returns
    -------
    Any
        The loaded model object.

    Raises
    ------
    FileNotFoundError
        If the model file does not exist.
    """
    model_path = _models_dir() / model_filename

    if not model_path.exists():
        raise FileNotFoundError(
            f"Model file not found: {model_path}\n"
            "Run ai-service/training/train.py first to generate saved models."
        )

    return joblib.load(model_path)


def predict_single(inputs: dict, model: Optional[Any] = None) -> float:
    """
    Run demand prediction for a single traffic observation.

    Parameters
    ----------
    inputs : dict
        Raw input fields matching the API request schema (geohash, day,
        timestamp, RoadType, LargeVehicles, Landmarks, Temperature, Weather).
    model : Any, optional
        Pre-loaded model object. If None, ``best_model.pkl`` is loaded.

    Returns
    -------
    float
        Predicted demand value clipped to [0.0, 1.0].
    """
    if model is None:
        model = load_model()

    # Normalise column names to match training schema
    input_row = _normalise_inputs(inputs)

    df = pd.DataFrame([input_row])
    df = engineer_features(df)

    # Select only the required feature columns (fills missing with 0)
    for col in FEATURE_COLS:
        if col not in df.columns:
            df[col] = 0

    X = df[FEATURE_COLS].values
    prediction = float(model.predict(X)[0])
    return float(np.clip(prediction, 0.0, 1.0))


def predict_batch(df: pd.DataFrame, model: Optional[Any] = None) -> np.ndarray:
    """
    Run demand predictions for a batch DataFrame.

    Parameters
    ----------
    df : pd.DataFrame
        DataFrame where each row is a traffic observation.
    model : Any, optional
        Pre-loaded model object. If None, ``best_model.pkl`` is loaded.

    Returns
    -------
    np.ndarray
        Array of predicted demand values clipped to [0, 1].
    """
    if model is None:
        model = load_model()

    df_feat = engineer_features(df.copy())

    for col in FEATURE_COLS:
        if col not in df_feat.columns:
            df_feat[col] = 0

    X = df_feat[FEATURE_COLS].values
    predictions = model.predict(X).astype(float)
    return np.clip(predictions, 0.0, 1.0)


def get_model_info() -> dict:
    """
    Load and return model metadata from ``model_metadata.json``.

    Returns
    -------
    dict
        Metadata dictionary. Returns a fallback dict if file is missing.
    """
    metadata_path = _models_dir() / "model_metadata.json"

    if not metadata_path.exists():
        return {
            "model_name": "unknown",
            "r2_score": None,
            "mae": None,
            "rmse": None,
            "trained_at": None,
            "status": "metadata_not_found — run training first",
        }

    with open(metadata_path, "r", encoding="utf-8") as f:
        return json.load(f)


# ── Private helpers ────────────────────────────────────────────────────────────

def _normalise_inputs(inputs: dict) -> dict:
    """
    Map API field names to the column names expected by engineer_features.

    Handles both camelCase API names and snake_case / original column names.
    """
    mapping = {
        "road_type": "RoadType",
        "roadType": "RoadType",
        "large_vehicles": "LargeVehicles",
        "largeVehicles": "LargeVehicles",
        "temperature": "Temperature",
        "weather": "Weather",
        "number_of_lanes": "NumberofLanes",
        "numberOfLanes": "NumberofLanes",
    }

    normalised = {}
    for k, v in inputs.items():
        normalised[mapping.get(k, k)] = v

    return normalised
