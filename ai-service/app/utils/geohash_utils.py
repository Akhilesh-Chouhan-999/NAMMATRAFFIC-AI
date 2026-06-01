"""
NammaTraffic AI Service - Geohash Utility Functions
====================================================
Provides geohash ↔ coordinate conversion helpers used throughout the service.
"""

from typing import Optional

# ── Try importing geohash library ─────────────────────────────────────────────
try:
    import geohash as gh
    _GEOHASH_AVAILABLE = True
except ImportError:
    try:
        import python_geohash as gh
        _GEOHASH_AVAILABLE = True
    except ImportError:
        _GEOHASH_AVAILABLE = False

# ── Bengaluru fallback coordinates ────────────────────────────────────────────
_DEFAULT_LAT: float = 12.9716
_DEFAULT_LNG: float = 77.5946


def decode_geohash(geohash_str: str) -> tuple[float, float]:
    """
    Decode a geohash string to (latitude, longitude).

    Parameters
    ----------
    geohash_str : str
        The geohash to decode (e.g. 'qp02z1').

    Returns
    -------
    tuple[float, float]
        (lat, lng) pair. Returns Bengaluru city centre on any error.
    """
    if not isinstance(geohash_str, str) or not geohash_str.strip():
        return _DEFAULT_LAT, _DEFAULT_LNG

    if not _GEOHASH_AVAILABLE:
        return _DEFAULT_LAT, _DEFAULT_LNG

    try:
        lat, lng = gh.decode(geohash_str.strip())
        return float(lat), float(lng)
    except Exception:
        return _DEFAULT_LAT, _DEFAULT_LNG


def encode_to_geohash(lat: float, lng: float, precision: int = 6) -> Optional[str]:
    """
    Encode a latitude/longitude pair into a geohash string.

    Parameters
    ----------
    lat : float
        Latitude.
    lng : float
        Longitude.
    precision : int
        Geohash character precision (default 6).

    Returns
    -------
    Optional[str]
        Geohash string, or None if the library is unavailable.
    """
    if not _GEOHASH_AVAILABLE:
        return None

    try:
        return gh.encode(lat, lng, precision)
    except Exception:
        return None


def decode_geohash_with_error(geohash_str: str) -> dict:
    """
    Decode a geohash and return a dict with lat, lng, and error info.

    Parameters
    ----------
    geohash_str : str
        The geohash to decode.

    Returns
    -------
    dict
        ``{lat, lng, geohash, is_fallback}``
    """
    lat, lng = decode_geohash(geohash_str)
    is_fallback = (lat == _DEFAULT_LAT and lng == _DEFAULT_LNG)

    return {
        "lat": lat,
        "lng": lng,
        "geohash": geohash_str,
        "is_fallback": is_fallback,
    }
