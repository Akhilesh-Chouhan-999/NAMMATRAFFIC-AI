"""
NammaTraffic AI Service - Application Constants
================================================
Centralised constants used across the AI service.
"""

# ── Bengaluru City Centre Coordinates ─────────────────────────────────────────
BENGALURU_CENTER: dict = {
    "lat": 12.9716,
    "lng": 77.5946,
}

# ── Peak Hour Definitions ─────────────────────────────────────────────────────
PEAK_HOURS_MORNING: list[int] = list(range(7, 11))   # 7 AM – 10 AM
PEAK_HOURS_EVENING: list[int] = list(range(17, 22))  # 5 PM – 9 PM

# ── Categorical Encoding Maps ─────────────────────────────────────────────────
WEATHER_MAP: dict[str, int] = {
    "Sunny": 0,
    "Rainy": 1,
    "Cloudy": 2,
    "Foggy": 3,
    "Snowy": 4,
}

ROAD_TYPE_MAP: dict[str, int] = {
    "Highway": 0,
    "Arterial": 1,
    "Collector": 2,
    "Residential": 3,
}

LARGE_VEHICLES_MAP: dict[str, int] = {
    "Allowed": 1,
    "Not Allowed": 0,
}

LANDMARKS_MAP: dict[str, int] = {
    "Yes": 1,
    "No": 0,
}

# ── Risk Level Thresholds ─────────────────────────────────────────────────────
RISK_LOW_MAX: float = 0.30
RISK_MEDIUM_MAX: float = 0.55
RISK_HIGH_MAX: float = 0.75

# ── Model Paths ───────────────────────────────────────────────────────────────
SAVED_MODELS_DIR: str = "saved_models"
BEST_MODEL_FILENAME: str = "best_model.pkl"
MODEL_METADATA_FILENAME: str = "model_metadata.json"
FEATURE_COLUMNS_FILENAME: str = "feature_columns.json"

# ── Bengaluru Representative Geohashes ────────────────────────────────────────
# Covering MG Road, Whitefield, Electronic City, Koramangala, Hebbal, etc.
BENGALURU_GEOHASHES: list[str] = [
    "qp02z1",  # MG Road / Central
    "qp02zt",  # Indiranagar
    "qp08bj",  # Koramangala
    "qp08gt",  # BTM Layout
    "qp09ms",  # Whitefield
    "qp09mt",  # Marathahalli
    "qp09mh",  # Outer Ring Road East
    "qp09mg",  # Sarjapur
    "qp02wz",  # Jayanagar
    "qp02wy",  # JP Nagar
    "qp02xp",  # Banashankari
    "qp02xr",  # Vijayanagar
    "qp09j8",  # Electronic City Phase 1
    "qp09j9",  # Electronic City Phase 2
    "qp09je",  # Begur
    "qp09jf",  # Hulimavu
    "qp02zz",  # Frazer Town
    "qp09hv",  # Madiwala
    "qp09hu",  # HSR Layout
    "qp03n0",  # Hebbal
    "qp03n2",  # Yelahanka
    "qp03kz",  # Nagavara
    "qp03ky",  # HBR Layout
    "qp02zy",  # Richmond Town
    "qp02zw",  # Langford Town
    "qp09mr",  # Kadubeesanahalli
    "qp09mq",  # Brookefield
    "qp03j8",  # Tumkur Road / Yeshwanthpur
    "qp03j9",  # Rajajinagar
    "qp03je",  # Mathikere
]
