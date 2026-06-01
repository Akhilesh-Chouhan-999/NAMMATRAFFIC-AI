"""
NammaTraffic AI Service - Recommendation Engine
================================================
Generates operational traffic management recommendations based on predicted
demand, weather conditions, road type, and vehicle constraints.
"""

from typing import TypedDict


class RecommendationResult(TypedDict):
    """Structured recommendation output."""
    risk_level: str
    actions: list[str]
    priority: int
    estimated_relief_percent: float


# ── Action Lookup Tables ──────────────────────────────────────────────────────
_CRITICAL_ACTIONS: list[str] = [
    "Deploy traffic police immediately at intersection",
    "Activate adaptive signal control system",
    "Issue public congestion alert via BMTC/BMRCL apps",
    "Restrict heavy commercial vehicles entry until demand drops below 0.6",
    "Open emergency contra-flow lanes if available",
    "Coordinate with hospitals for emergency vehicle priority corridors",
]

_HIGH_ACTIONS: list[str] = [
    "Increase traffic signal cycle time by 20-30 seconds",
    "Alert nearest traffic control station",
    "Recommend alternate routes via Variable Message Signs",
    "Pre-position traffic personnel at bottleneck points",
]

_MEDIUM_ACTIONS: list[str] = [
    "Issue precautionary advisory to commuters",
    "Monitor zone every 15 minutes",
    "Prepare traffic personnel for deployment if demand rises",
]

_LOW_ACTIONS: list[str] = [
    "No immediate action required",
    "Continue standard monitoring cycle",
    "Log for historical analysis",
]


def generate_recommendations(
    demand: float,
    weather: str = "Sunny",
    road_type: str = "Arterial",
    large_vehicles: str = "Not Allowed",
    is_peak_hour: int = 0,
) -> RecommendationResult:
    """
    Generate actionable traffic management recommendations.

    Parameters
    ----------
    demand : float
        Predicted traffic demand value in [0, 1].
    weather : str
        Current weather condition (e.g. 'Rainy', 'Sunny', 'Foggy').
    road_type : str
        Type of road (e.g. 'Highway', 'Arterial', 'Residential').
    large_vehicles : str
        Whether large vehicles are allowed ('Allowed' | 'Not Allowed').
    is_peak_hour : int
        1 if the current time is a peak hour, 0 otherwise.

    Returns
    -------
    RecommendationResult
        Dictionary with ``risk_level``, ``actions``, ``priority``,
        and ``estimated_relief_percent``.
    """
    demand = float(demand)
    demand = max(0.0, min(1.0, demand))

    # ── Select base actions by risk band ──────────────────────────────────────
    if demand >= 0.75:
        risk_level = "Critical"
        actions = list(_CRITICAL_ACTIONS)
        priority = 1
        estimated_relief_percent = 35.0

    elif demand >= 0.55:
        risk_level = "High"
        actions = list(_HIGH_ACTIONS)
        priority = 2
        estimated_relief_percent = 20.0

    elif demand >= 0.30:
        risk_level = "Medium"
        actions = list(_MEDIUM_ACTIONS)
        priority = 3
        estimated_relief_percent = 10.0

    else:
        risk_level = "Low"
        actions = list(_LOW_ACTIONS)
        priority = 4
        estimated_relief_percent = 0.0

    # ── Conditional weather augmentation ─────────────────────────────────────
    if isinstance(weather, str) and weather.strip().lower() == "rainy":
        actions.append("Ensure drainage clearance on road surface")
        if demand >= 0.30:
            actions.append(
                "Reduce speed limits by 20 km/h and activate wet-road warning signage"
            )

    # ── Heavy vehicle restriction augmentation ────────────────────────────────
    if (
        isinstance(large_vehicles, str)
        and large_vehicles.strip().lower() == "allowed"
        and demand >= 0.55
    ):
        actions.append(
            "Consider temporary restriction of heavy vehicles on this corridor"
        )

    # ── Peak hour escalation ──────────────────────────────────────────────────
    if is_peak_hour == 1 and demand >= 0.30 and risk_level not in ("Critical",):
        actions.append(
            "Coordinate with nearby metro stations for park-and-ride messaging"
        )

    return {
        "risk_level": risk_level,
        "actions": actions,
        "priority": priority,
        "estimated_relief_percent": estimated_relief_percent,
    }
