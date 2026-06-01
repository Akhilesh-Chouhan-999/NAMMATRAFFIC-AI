/**
 * src/routes/analytics.routes.js — Analytics Routes
 * All routes require authentication.
 *
 * GET /api/analytics/dashboard          → getDashboard
 * GET /api/analytics/trends             → getTrends (?days=30)
 * GET /api/analytics/heatmap            → getHeatmapData (?day=Monday&timestamp=8)
 * GET /api/analytics/weather-impact     → getWeatherImpact
 * GET /api/analytics/road-type-impact   → getRoadTypeImpact
 * GET /api/analytics/top-zones          → getTopZones (?limit=10)
 */

const router = require('express').Router();

const {
  getDashboard,
  getTrends,
  getHeatmapData,
  getWeatherImpact,
  getRoadTypeImpact,
  getTopZones,
} = require('../controllers/analytics.controller');

const { authenticate } = require('../middleware/auth.middleware');

// Apply auth to all analytics routes
router.use(authenticate);

// ── Routes ────────────────────────────────────────────────────────────────────
router.get('/dashboard',        getDashboard);
router.get('/trends',           getTrends);
router.get('/heatmap',          getHeatmapData);
router.get('/weather-impact',   getWeatherImpact);
router.get('/road-type-impact', getRoadTypeImpact);
router.get('/top-zones',        getTopZones);

module.exports = router;
