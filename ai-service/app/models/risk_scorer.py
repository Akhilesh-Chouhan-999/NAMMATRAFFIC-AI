"""
NammaTraffic AI Service - Risk Scorer
======================================
Maps raw demand predictions to actionable risk levels with human-readable
descriptions, colors, and urgency tags for the dashboard UI.
"""

from typing import TypedDict


class RiskInfo(TypedDict):
    """Typed dict representing a classified risk level result."""
    risk_level: str
    color: str
    emoji: str
    description: str
    urgency: str


# ── Risk Level Definitions ────────────────────────────────────────────────────
_RISK_BANDS: list[tuple[float, RiskInfo]] = [
    (
        0.30,
        {
            "risk_level": "Low",
            "color": "#22c55e",
            "emoji": "🟢",
            "description": "Normal traffic flow",
            "urgency": "Monitor",
        },
    ),
    (
        0.55,
        {
            "risk_level": "Medium",
            "color": "#eab308",
            "emoji": "🟡",
            "description": "Moderate congestion expected",
            "urgency": "Advisory",
        },
    ),
    (
        0.75,
        {
            "risk_level": "High",
            "color": "#f97316",
            "emoji": "🟠",
            "description": "High congestion predicted",
            "urgency": "Alert",
        },
    ),
    (
        float("inf"),
        {
            "risk_level": "Critical",
            "color": "#ef4444",
            "emoji": "🔴",
            "description": "Severe congestion imminent",
            "urgency": "Immediate Action",
        },
    ),
]


def classify_risk(demand: float) -> RiskInfo:
    """
    Classify a demand value (0.0–1.0) into a risk level category.

    Parameters
    ----------
    demand : float
        Predicted traffic demand. Should be in the range [0, 1].

    Returns
    -------
    RiskInfo
        Dictionary containing ``risk_level``, ``color``, ``emoji``,
        ``description``, and ``urgency``.

    Examples
    --------
    >>> classify_risk(0.20)
    {'risk_level': 'Low', 'color': '#22c55e', ...}
    >>> classify_risk(0.80)
    {'risk_level': 'Critical', 'color': '#ef4444', ...}
    """
    demand = float(demand)
    demand = max(0.0, min(1.0, demand))  # clip to valid range

    for threshold, info in _RISK_BANDS:
        if demand < threshold:
            return dict(info)  # return a copy

    # Fallback (should never reach here due to inf threshold)
    return dict(_RISK_BANDS[-1][1])
