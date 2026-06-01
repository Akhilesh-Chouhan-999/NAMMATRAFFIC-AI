/**
 * src/controllers/prediction.controller.js — Prediction Controller
 * Orchestrates AI service calls, DB persistence, and response formatting.
 */

const aiService   = require('../services/aiService');
const Prediction  = require('../models/Prediction');

// ── Helper: Derive Risk Level from Demand ─────────────────────────────────────
const getRiskLevel = (demand) => {
  if (demand >= 90)  return 'Critical';
  if (demand >= 70)  return 'High';
  if (demand >= 45)  return 'Medium';
  return 'Low';
};

// ── Controller: Create Prediction ─────────────────────────────────────────────
/**
 * POST /api/predictions
 * Body: { geohash, day, timestamp, roadType, numberOfLanes,
 *         largeVehicles, landmarks, temperature, weather }
 */
const predict = async (req, res, next) => {
  try {
    const inputs = {
      geohash:       req.body.geohash,
      day:           req.body.day,
      timestamp:     req.body.timestamp,
      road_type:     req.body.roadType,
      num_lanes:     req.body.numberOfLanes,
      large_vehicles:req.body.largeVehicles,
      landmarks:     req.body.landmarks,
      temperature:   req.body.temperature,
      weather:       req.body.weather,
    };

    // ── Parallel AI calls ──────────────────────────────────────────────────
    const [predResult, explainResult] = await Promise.all([
      aiService.predictSingle(inputs),
      aiService.explainPrediction(inputs),
    ]);

    const predictedDemand = predResult.predicted_demand ?? predResult.predictedDemand;
    const confidence      = predResult.confidence ?? null;
    const modelUsed       = predResult.model_used ?? predResult.modelUsed ?? 'XGBoost';
    const shapValues      = explainResult.shap_values ?? explainResult.shapValues ?? {};
    const recommendations = explainResult.recommendations ?? predResult.recommendations ?? [];
    const riskLevel       = predResult.risk_level ?? getRiskLevel(predictedDemand);

    // ── Persist to Database ────────────────────────────────────────────────
    const prediction = await Prediction.create({
      userId:         req.user._id,
      geohash:        req.body.geohash,
      day:            req.body.day,
      timestamp:      req.body.timestamp,
      roadType:       req.body.roadType,
      numberOfLanes:  req.body.numberOfLanes,
      largeVehicles:  req.body.largeVehicles,
      landmarks:      req.body.landmarks,
      temperature:    req.body.temperature,
      weather:        req.body.weather,
      predictedDemand,
      riskLevel,
      shapValues,
      recommendations,
      modelUsed,
      confidence,
    });

    // ── Build SHAP Factor Summary ──────────────────────────────────────────
    const shapFactors = Object.entries(shapValues)
      .map(([feature, value]) => ({ feature, value }))
      .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
      .slice(0, 5);

    res.status(201).json({
      success: true,
      data: {
        id:             prediction._id,
        predictedDemand,
        riskLevel,
        confidence,
        modelUsed,
        shapFactors,
        recommendations,
        inputs:         req.body,
        createdAt:      prediction.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Get All Predictions (paginated) ───────────────────────────────
/**
 * GET /api/predictions?page=1&limit=20
 */
const getPredictions = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip  = (page - 1) * limit;

    const [predictions, total] = await Promise.all([
      Prediction.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-shapValues'), // exclude large shap blob from list view
      Prediction.countDocuments({ userId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: predictions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Get Single Prediction ────────────────────────────────────────
/**
 * GET /api/predictions/:id
 */
const getPrediction = async (req, res, next) => {
  try {
    const prediction = await Prediction.findOne({
      _id:    req.params.id,
      userId: req.user._id,
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found.',
      });
    }

    res.status(200).json({ success: true, data: prediction });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Delete Prediction ─────────────────────────────────────────────
/**
 * DELETE /api/predictions/:id
 */
const deletePrediction = async (req, res, next) => {
  try {
    const prediction = await Prediction.findOne({
      _id:    req.params.id,
      userId: req.user._id,
    });

    if (!prediction) {
      return res.status(404).json({
        success: false,
        message: 'Prediction not found or not owned by you.',
      });
    }

    await prediction.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Prediction deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { predict, getPredictions, getPrediction, deletePrediction };
