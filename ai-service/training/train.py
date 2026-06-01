"""
NammaTraffic AI Service - Model Training Script
=================================================
Trains XGBoost, LightGBM, and CatBoost models on the Bengaluru traffic dataset.
Evaluates each model, selects the best performer, and saves all artifacts.

Usage:
    cd ai-service/training
    python train.py

    OR from project root:
    python -m training.train
"""

import json
import sys
import os
import warnings
from datetime import datetime, timezone
from pathlib import Path

# Force UTF-8 encoding for standard output on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')

import joblib
import numpy as np
import pandas as pd
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split

warnings.filterwarnings("ignore")

# ── Path Setup ────────────────────────────────────────────────────────────────
# Allow importing from app/ regardless of working directory
_TRAINING_DIR = Path(__file__).resolve().parent           # ai-service/training/
_SERVICE_ROOT = _TRAINING_DIR.parent                      # ai-service/
_PROJECT_ROOT = _SERVICE_ROOT.parent                      # NammaTraffic AI/

sys.path.insert(0, str(_SERVICE_ROOT))

from app.features.engineer import engineer_features, FEATURE_COLS

# ── Configuration ─────────────────────────────────────────────────────────────
TRAIN_CSV = _PROJECT_ROOT / "dataset" / "train.csv"
SAVED_MODELS_DIR = _SERVICE_ROOT / "saved_models"
TARGET_COL = "demand"
RANDOM_STATE = 42
TEST_SIZE = 0.20

# ── Model hyperparameters ─────────────────────────────────────────────────────
XGB_PARAMS = dict(
    n_estimators=500,
    learning_rate=0.05,
    max_depth=7,
    subsample=0.8,
    colsample_bytree=0.8,
    random_state=RANDOM_STATE,
    n_jobs=-1,
    verbosity=0,
)

LGBM_PARAMS = dict(
    n_estimators=500,
    learning_rate=0.05,
    num_leaves=63,
    subsample=0.8,
    random_state=RANDOM_STATE,
    n_jobs=-1,
    verbose=-1,
)

CATBOOST_PARAMS = dict(
    iterations=500,
    learning_rate=0.05,
    depth=7,
    verbose=0,
    random_seed=RANDOM_STATE,
)


# ── Utility Functions ─────────────────────────────────────────────────────────

def _print_separator(title: str = "") -> None:
    width = 70
    if title:
        padding = (width - len(title) - 2) // 2
        print(f"\n{'─' * padding} {title} {'─' * padding}")
    else:
        print("─" * width)


def _evaluate(model, X_val: np.ndarray, y_val: np.ndarray) -> dict:
    """Evaluate a model and return metric dict."""
    preds = np.clip(model.predict(X_val), 0.0, 1.0)
    r2 = r2_score(y_val, preds)
    mae = mean_absolute_error(y_val, preds)
    rmse = float(np.sqrt(mean_squared_error(y_val, preds)))
    return {"r2_score": round(r2, 6), "mae": round(mae, 6), "rmse": round(rmse, 6)}


def _print_metrics_table(results: dict) -> None:
    """Print a formatted comparison table of model metrics."""
    _print_separator("Model Comparison")
    header = f"{'Model':<15} {'R² Score':>12} {'MAE':>12} {'RMSE':>12}"
    print(header)
    print("─" * len(header))

    for model_name, metrics in results.items():
        print(
            f"{model_name:<15} "
            f"{metrics['r2_score']:>12.6f} "
            f"{metrics['mae']:>12.6f} "
            f"{metrics['rmse']:>12.6f}"
        )


# ── Main Training Loop ────────────────────────────────────────────────────────

def train() -> None:
    """
    Execute the full training pipeline:
    1. Load and feature-engineer the dataset
    2. Split into train / validation sets
    3. Train XGBoost, LightGBM, CatBoost
    4. Evaluate and compare on validation set
    5. Save all models + best model + metadata
    """
    _print_separator("NammaTraffic AI — Model Training")
    print(f"Started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    print(f"Dataset   : {TRAIN_CSV}")
    print(f"Output    : {SAVED_MODELS_DIR}")

    # ── 1. Load dataset ───────────────────────────────────────────────────────
    _print_separator("Loading Dataset")
    if not TRAIN_CSV.exists():
        print(f"❌ Dataset not found: {TRAIN_CSV}")
        sys.exit(1)

    df = pd.read_csv(TRAIN_CSV)
    print(f"✅ Loaded {len(df):,} rows × {len(df.columns)} columns")
    print(f"   Columns: {list(df.columns)}")

    # Drop rows where target is missing
    df = df.dropna(subset=[TARGET_COL])
    print(f"   After dropping null demand: {len(df):,} rows")

    # ── 2. Feature Engineering ────────────────────────────────────────────────
    _print_separator("Feature Engineering")
    df = engineer_features(df)
    print(f"✅ Engineered features: {FEATURE_COLS}")

    # Ensure all feature columns exist
    for col in FEATURE_COLS:
        if col not in df.columns:
            df[col] = 0
            print(f"   ⚠️  Missing feature '{col}' filled with 0")

    X = df[FEATURE_COLS].values.astype(float)
    y = df[TARGET_COL].values.astype(float)
    print(f"✅ X shape: {X.shape} | y range: [{y.min():.4f}, {y.max():.4f}]")

    # ── 3. Train / Validation Split ───────────────────────────────────────────
    _print_separator("Train / Validation Split")
    X_train, X_val, y_train, y_val = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE
    )
    print(f"✅ Train: {X_train.shape[0]:,} | Val: {X_val.shape[0]:,}")

    # ── 4. Train Models ───────────────────────────────────────────────────────
    models = {}
    metrics_all = {}

    # XGBoost
    _print_separator("Training XGBoost")
    from xgboost import XGBRegressor
    xgb = XGBRegressor(**XGB_PARAMS)
    xgb.fit(
        X_train, y_train,
        eval_set=[(X_val, y_val)],
        verbose=False,
    )
    models["XGBoost"] = xgb
    metrics_all["XGBoost"] = _evaluate(xgb, X_val, y_val)
    print(f"✅ XGBoost — R²={metrics_all['XGBoost']['r2_score']:.4f} | MAE={metrics_all['XGBoost']['mae']:.4f}")

    # LightGBM
    _print_separator("Training LightGBM")
    from lightgbm import LGBMRegressor
    lgbm = LGBMRegressor(**LGBM_PARAMS)
    lgbm.fit(
        X_train, y_train,
        eval_set=[(X_val, y_val)],
    )
    models["LightGBM"] = lgbm
    metrics_all["LightGBM"] = _evaluate(lgbm, X_val, y_val)
    print(f"✅ LightGBM — R²={metrics_all['LightGBM']['r2_score']:.4f} | MAE={metrics_all['LightGBM']['mae']:.4f}")

    # CatBoost
    _print_separator("Training CatBoost")
    from catboost import CatBoostRegressor
    cat = CatBoostRegressor(**CATBOOST_PARAMS)
    cat.fit(X_train, y_train, eval_set=(X_val, y_val))
    models["CatBoost"] = cat
    metrics_all["CatBoost"] = _evaluate(cat, X_val, y_val)
    print(f"✅ CatBoost — R²={metrics_all['CatBoost']['r2_score']:.4f} | MAE={metrics_all['CatBoost']['mae']:.4f}")

    # ── 5. Print Comparison ───────────────────────────────────────────────────
    _print_metrics_table(metrics_all)

    # Determine best model (highest R²)
    best_name = max(metrics_all, key=lambda k: metrics_all[k]["r2_score"])
    best_model = models[best_name]
    best_metrics = metrics_all[best_name]
    print(f"\n🏆 Best Model: {best_name} (R²={best_metrics['r2_score']:.6f})")

    # ── 6. Save All Models ────────────────────────────────────────────────────
    _print_separator("Saving Models")
    SAVED_MODELS_DIR.mkdir(parents=True, exist_ok=True)

    filename_map = {
        "XGBoost": "xgb_model.pkl",
        "LightGBM": "lgbm_model.pkl",
        "CatBoost": "catboost_model.pkl",
    }

    for name, model in models.items():
        path = SAVED_MODELS_DIR / filename_map[name]
        joblib.dump(model, path)
        print(f"💾 Saved {name} → {path.name}")

    # Save best model
    best_path = SAVED_MODELS_DIR / "best_model.pkl"
    joblib.dump(best_model, best_path)
    print(f"🏆 Saved best model ({best_name}) → best_model.pkl")

    # ── 7. Save Metadata ──────────────────────────────────────────────────────
    metadata = {
        "model_name": best_name,
        "r2_score": best_metrics["r2_score"],
        "mae": best_metrics["mae"],
        "rmse": best_metrics["rmse"],
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "train_rows": int(X_train.shape[0]),
        "val_rows": int(X_val.shape[0]),
        "feature_count": len(FEATURE_COLS),
        "all_model_metrics": metrics_all,
    }

    metadata_path = SAVED_MODELS_DIR / "model_metadata.json"
    with open(metadata_path, "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)
    print(f"📄 Saved model_metadata.json")

    # ── 8. Save Feature Columns ───────────────────────────────────────────────
    features_path = SAVED_MODELS_DIR / "feature_columns.json"
    with open(features_path, "w", encoding="utf-8") as f:
        json.dump({"feature_columns": FEATURE_COLS}, f, indent=2)
    print(f"📄 Saved feature_columns.json")

    _print_separator("Training Complete")
    print(f"✅ All artifacts saved to: {SAVED_MODELS_DIR}")
    print(f"   Best model : {best_name}")
    print(f"   R² Score   : {best_metrics['r2_score']:.6f}")
    print(f"   MAE        : {best_metrics['mae']:.6f}")
    print(f"   RMSE       : {best_metrics['rmse']:.6f}")
    print()


if __name__ == "__main__":
    train()
