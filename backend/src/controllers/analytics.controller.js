/**
 * src/controllers/analytics.controller.js — Analytics Controller
 * Aggregates Prediction documents and delegates heatmap requests to AI service.
 */

const Prediction = require('../models/Prediction');
const aiService  = require('../services/aiService');

// ── Controller: Dashboard Summary ─────────────────────────────────────────────
/**
 * GET /api/analytics/dashboard
 * Returns a compact summary for the main dashboard tiles.
 */
const getDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [aggregated, recentPredictions, totalPredictions] = await Promise.all([
      Prediction.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            avgDemand:  { $avg: '$predictedDemand' },
            peakDemand: { $max: '$predictedDemand' },
            // Risk distribution counts
            lowCount:      { $sum: { $cond: [{ $eq: ['$riskLevel', 'Low'] },      1, 0] } },
            mediumCount:   { $sum: { $cond: [{ $eq: ['$riskLevel', 'Medium'] },   1, 0] } },
            highCount:     { $sum: { $cond: [{ $eq: ['$riskLevel', 'High'] },     1, 0] } },
            criticalCount: { $sum: { $cond: [{ $eq: ['$riskLevel', 'Critical'] }, 1, 0] } },
          },
        },
      ]),

      // Top-5 zones by average demand
      Prediction.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id:       '$geohash',
            avgDemand: { $avg: '$predictedDemand' },
            count:     { $sum: 1 },
            riskLevel: { $last:  '$riskLevel' },
          },
        },
        { $sort: { avgDemand: -1 } },
        { $limit: 5 },
        { $project: { geohash: '$_id', avgDemand: 1, count: 1, riskLevel: 1, _id: 0 } },
      ]),

      Prediction.find({ userId })
        .sort({ createdAt: -1 })
        .limit(10)
        .select('geohash day timestamp predictedDemand riskLevel createdAt'),

      Prediction.countDocuments({ userId }),
    ]);

    const stats = aggregated[0] || {};

    res.status(200).json({
      success: true,
      data: {
        avgDemand:        stats.avgDemand  ? parseFloat(stats.avgDemand.toFixed(2))  : 0,
        peakDemand:       stats.peakDemand ? parseFloat(stats.peakDemand.toFixed(2)) : 0,
        totalPredictions,
        riskDistribution: {
          Low:      stats.lowCount      || 0,
          Medium:   stats.mediumCount   || 0,
          High:     stats.highCount     || 0,
          Critical: stats.criticalCount || 0,
        },
        topZones:          recentPredictions[1] ?? [], // re-use aggregation result
        recentPredictions,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Demand Trends (by day) ───────────────────────────────────────
/**
 * GET /api/analytics/trends
 * Groups predictions by calendar day and computes average demand.
 */
const getTrends = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const since = new Date();
    since.setDate(since.getDate() - days);

    const trends = await Prediction.aggregate([
      {
        $match: {
          userId:    req.user._id,
          createdAt: { $gte: since },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          avgDemand: { $avg: '$predictedDemand' },
          count:     { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
      {
        $project: {
          day:       '$_id',
          avgDemand: { $round: ['$avgDemand', 2] },
          count:     1,
          _id:       0,
        },
      },
    ]);

    res.status(200).json({ success: true, data: trends });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Heatmap Data ──────────────────────────────────────────────────
/**
 * GET /api/analytics/heatmap?day=Monday&timestamp=8
 */
const getHeatmapData = async (req, res, next) => {
  try {
    const { day = 'Monday', timestamp = 8 } = req.query;
    const heatmap = await aiService.getHeatmapData(day, parseInt(timestamp));
    res.status(200).json({ success: true, data: heatmap });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Weather Impact ────────────────────────────────────────────────
/**
 * GET /api/analytics/weather-impact
 */
const getWeatherImpact = async (req, res, next) => {
  try {
    const result = await Prediction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id:       '$weather',
          avgDemand: { $avg: '$predictedDemand' },
          count:     { $sum: 1 },
        },
      },
      { $sort: { avgDemand: -1 } },
      {
        $project: {
          weather:   '$_id',
          avgDemand: { $round: ['$avgDemand', 2] },
          count:     1,
          _id:       0,
        },
      },
    ]);

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Road Type Impact ──────────────────────────────────────────────
/**
 * GET /api/analytics/road-type-impact
 */
const getRoadTypeImpact = async (req, res, next) => {
  try {
    const result = await Prediction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id:       '$roadType',
          avgDemand: { $avg: '$predictedDemand' },
          count:     { $sum: 1 },
        },
      },
      { $sort: { avgDemand: -1 } },
      {
        $project: {
          roadType:  '$_id',
          avgDemand: { $round: ['$avgDemand', 2] },
          count:     1,
          _id:       0,
        },
      },
    ]);

    res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Top Zones ─────────────────────────────────────────────────────
/**
 * GET /api/analytics/top-zones
 */
const getTopZones = async (req, res, next) => {
  try {
    const limit = Math.min(50, parseInt(req.query.limit) || 10);

    const zones = await Prediction.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id:       '$geohash',
          avgDemand: { $avg: '$predictedDemand' },
          count:     { $sum: 1 },
          riskLevel: { $last: '$riskLevel' },
        },
      },
      { $sort: { avgDemand: -1 } },
      { $limit: limit },
      {
        $project: {
          geohash:   '$_id',
          avgDemand: { $round: ['$avgDemand', 2] },
          count:     1,
          riskLevel: 1,
          _id:       0,
        },
      },
    ]);

    res.status(200).json({ success: true, data: zones });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboard,
  getTrends,
  getHeatmapData,
  getWeatherImpact,
  getRoadTypeImpact,
  getTopZones,
};
