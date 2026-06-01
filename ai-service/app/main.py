"""
NammaTraffic AI Service - FastAPI Application Entry Point
===========================================================
Initialises the FastAPI app, registers all routers, configures CORS,
and loads the best ML model on startup.
"""

import json
import logging
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import predict, explain, simulate, heatmap, recommend, copilot

# ── Logging configuration ─────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("nammatraffic")

# ── Model path ────────────────────────────────────────────────────────────────
_SERVICE_ROOT = Path(__file__).resolve().parents[1]  # ai-service/
_BEST_MODEL_PATH = _SERVICE_ROOT / "saved_models" / "best_model.pkl"
_METADATA_PATH = _SERVICE_ROOT / "saved_models" / "model_metadata.json"


# ── Lifespan event (replaces deprecated @app.on_event) ───────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application startup / shutdown lifecycle manager.
    Loads the best trained model into app.state on startup.
    """
    # ── STARTUP ────────────────────────────────────────────────────────────────
    logger.info("🚦 NammaTraffic AI Service starting up…")

    try:
        import joblib
        if _BEST_MODEL_PATH.exists():
            app.state.model = joblib.load(_BEST_MODEL_PATH)
            logger.info(f"✅ Model loaded from: {_BEST_MODEL_PATH}")

            # Log model metadata if available
            if _METADATA_PATH.exists():
                with open(_METADATA_PATH, "r") as f:
                    meta = json.load(f)
                logger.info(
                    f"📊 Model: {meta.get('model_name')} | "
                    f"R²={meta.get('r2_score'):.4f} | "
                    f"MAE={meta.get('mae'):.4f}"
                )
        else:
            logger.warning(
                f"⚠️  No model found at {_BEST_MODEL_PATH}. "
                "Run training/train.py first. Predictions will fail until model is loaded."
            )
            app.state.model = None

    except Exception as exc:
        logger.error(f"❌ Failed to load model on startup: {exc}")
        app.state.model = None

    yield  # Application runs here

    # ── SHUTDOWN ───────────────────────────────────────────────────────────────
    logger.info("🛑 NammaTraffic AI Service shutting down…")
    app.state.model = None


# ── FastAPI Application ────────────────────────────────────────────────────────

app = FastAPI(
    title="NammaTraffic AI Service",
    description=(
        "AI-powered traffic demand prediction and management service for Bengaluru. "
        "Provides real-time demand forecasting, SHAP explainability, "
        "city-wide heatmaps, what-if simulation, and intelligent recommendations."
    ),
    version="1.0.0",
    contact={
        "name": "NammaTraffic AI Team",
        "email": "nammatraffic@example.com",
    },
    license_info={
        "name": "MIT",
    },
    lifespan=lifespan,
)


# ── CORS Middleware ────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],          # Open for all origins (restrict in production)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Router Registration ────────────────────────────────────────────────────────

app.include_router(predict.router)
app.include_router(explain.router)
app.include_router(simulate.router)
app.include_router(heatmap.router)
app.include_router(recommend.router)
app.include_router(copilot.router)


# ── Root Endpoints ────────────────────────────────────────────────────────────

@app.get("/", tags=["Status"], summary="Service Root")
async def root() -> dict:
    """Service health / identity endpoint."""
    return {
        "status": "NammaTraffic AI Service Running",
        "version": "1.0.0",
        "docs": "/docs",
        "redoc": "/redoc",
    }


@app.get("/health", tags=["Status"], summary="Health Check")
async def health() -> dict:
    """
    Lightweight health check endpoint.
    Returns model load status and service readiness.
    """
    model_loaded = hasattr(app.state, "model") and app.state.model is not None

    metadata = {}
    if _METADATA_PATH.exists():
        try:
            with open(_METADATA_PATH, "r") as f:
                metadata = json.load(f)
        except Exception:
            pass

    return {
        "status": "healthy",
        "model_loaded": model_loaded,
        "model_name": metadata.get("model_name", "unknown"),
        "model_r2": metadata.get("r2_score"),
        "version": "1.0.0",
    }
