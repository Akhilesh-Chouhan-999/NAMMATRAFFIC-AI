"""
NammaTraffic AI Service - Feature Engineering Module
=====================================================
Transforms raw traffic data into ML-ready features for demand prediction.
Handles geohash decoding, categorical encoding, and temporal feature extraction.
"""

import pandas as pd
import numpy as np
from typing import Optional

# ── Try importing geohash library ──────────────────────────────────────────────
try:
    import geohash as gh
    _GEOHASH_AVAILABLE = True
except ImportError:
    try:
        import python_geohash as gh
        _GEOHASH_AVAILABLE = True
    except ImportError:
        try:
            import pygeohash as gh
            _GEOHASH_AVAILABLE = True
        except ImportError:
            _GEOHASH_AVAILABLE = False

# ── Default coordinates for Bengaluru city center ──────────────────────────────
DEFAULT_LAT: float = 12.9716
DEFAULT_LNG: float = 77.5946

# ── Encoding maps ──────────────────────────────────────────────────────────────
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

# ── Ordered feature column list (must match model training order) ──────────────
FEATURE_COLS: list[str] = [
    "hour",
    "minute",
    "weekday",
    "is_weekend",
    "is_peak_hour",
    "is_night",
    "weather_enc",
    "road_type_enc",
    "large_vehicles_enc",
    "landmarks_enc",
    "Temperature",
    "day",
    "lat",
    "lng",
]


def _decode_geohash(h: str) -> tuple[float, float]:
    """
    Decode a geohash string to (lat, lng) coordinates.

    Parameters
    ----------
    h : str
        The geohash string to decode.

    Returns
    -------
    tuple[float, float]
        A (lat, lng) tuple. Falls back to Bengaluru city centre on error.
    """
    if not isinstance(h, str) or not h.strip():
        return DEFAULT_LAT, DEFAULT_LNG

    try:
        if _GEOHASH_AVAILABLE:
            lat, lng = gh.decode(h.strip())
            return float(lat), float(lng)
    except Exception:
        pass

    return DEFAULT_LAT, DEFAULT_LNG


def _parse_timestamp(ts_series: pd.Series) -> tuple[pd.Series, pd.Series]:
    """
    Parse a timestamp column formatted as 'HH:MM' or 'H:M' into hour and minute.

    Parameters
    ----------
    ts_series : pd.Series
        Series of timestamp strings.

    Returns
    -------
    tuple[pd.Series, pd.Series]
        (hour_series, minute_series) both as int64.
    """
    ts_str = ts_series.astype(str).str.strip()
    split = ts_str.str.split(":", expand=True)
    hour = pd.to_numeric(split[0], errors="coerce").fillna(0).astype(int)
    minute = pd.to_numeric(split[1], errors="coerce").fillna(0).astype(int) if split.shape[1] > 1 else pd.Series([0] * len(ts_series), dtype=int)
    return hour, minute


def engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """
    Apply full feature engineering pipeline to a traffic DataFrame.

    Performs the following transformations:
    - Parses ``timestamp`` → ``hour``, ``minute``
    - Derives ``weekday``, ``is_weekend``, ``is_peak_hour``, ``is_night``
    - Encodes ``Weather``, ``RoadType``, ``LargeVehicles``, ``Landmarks``
    - Fills missing ``Temperature`` with Bengaluru average (28.0 °C)
    - Decodes ``geohash`` → ``lat``, ``lng``

    Parameters
    ----------
    df : pd.DataFrame
        Raw traffic dataframe. Must contain at minimum:
        ``geohash``, ``day``, ``timestamp``.

    Returns
    -------
    pd.DataFrame
        Original dataframe augmented with all engineered feature columns.
        Guaranteed to contain all columns listed in ``FEATURE_COLS``.
    """
    df = df.copy()

    # ── Temporal Features ──────────────────────────────────────────────────────
    if "timestamp" in df.columns:
        df["hour"], df["minute"] = _parse_timestamp(df["timestamp"])
    else:
        df["hour"] = 0
        df["minute"] = 0

    # Weekday derived from ``day`` column (day is 1-indexed in dataset)
    day_col = pd.to_numeric(df.get("day", pd.Series([1] * len(df))), errors="coerce").fillna(1).astype(int)
    df["day"] = day_col
    df["weekday"] = day_col % 7  # 0=Monday … 6=Sunday

    df["is_weekend"] = (df["weekday"] >= 5).astype(int)

    df["is_peak_hour"] = df["hour"].apply(
        lambda h: 1 if (h in range(7, 11) or h in range(17, 22)) else 0
    )

    df["is_night"] = df["hour"].apply(
        lambda h: 1 if (h >= 22 or h <= 5) else 0
    )

    # ── Categorical Encoding ───────────────────────────────────────────────────
    df["weather_enc"] = (
        df["Weather"].map(WEATHER_MAP).fillna(0).astype(int)
        if "Weather" in df.columns
        else 0
    )

    df["road_type_enc"] = (
        df["RoadType"].map(ROAD_TYPE_MAP).fillna(2).astype(int)
        if "RoadType" in df.columns
        else 2
    )

    df["large_vehicles_enc"] = (
        df["LargeVehicles"].map(LARGE_VEHICLES_MAP).fillna(0).astype(int)
        if "LargeVehicles" in df.columns
        else 0
    )

    df["landmarks_enc"] = (
        df["Landmarks"].map(LANDMARKS_MAP).fillna(0).astype(int)
        if "Landmarks" in df.columns
        else 0
    )

    # ── Temperature ───────────────────────────────────────────────────────────
    if "Temperature" in df.columns:
        df["Temperature"] = pd.to_numeric(df["Temperature"], errors="coerce").fillna(28.0)
    else:
        df["Temperature"] = 28.0

    # ── Geohash → Lat/Lng ─────────────────────────────────────────────────────
    if "geohash" in df.columns:
        coords = df["geohash"].apply(_decode_geohash)
        df["lat"] = coords.apply(lambda c: c[0])
        df["lng"] = coords.apply(lambda c: c[1])
    else:
        df["lat"] = DEFAULT_LAT
        df["lng"] = DEFAULT_LNG

    return df
