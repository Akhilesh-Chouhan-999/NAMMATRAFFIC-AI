/**
 * src/controllers/simulation.controller.js — Simulation Controller
 * Manages what-if scenario runs and retrieves simulation history.
 */

const aiService        = require('../services/aiService');
const SimulationResult = require('../models/SimulationResult');

// ── Helper: Map snake_case AI response to camelCase ──────────────────────────
const normalizeSimResult = (data) => ({
  baselineDemand:  data.baseline_demand  ?? data.baselineDemand,
  simulatedDemand: data.simulated_demand ?? data.simulatedDemand,
  deltaPercent:    data.delta_percent    ?? data.deltaPercent,
  deltaAbsolute:   data.delta_absolute   ?? data.deltaAbsolute,
  insightText:     data.insight_text     ?? data.insightText ?? '',
  riskBaseline:    data.risk_baseline    ?? data.riskBaseline,
  riskSimulated:   data.risk_simulated   ?? data.riskSimulated,
});

// ── Controller: Run Simulation ────────────────────────────────────────────────
/**
 * POST /api/simulation/run
 * Body: { title, baseline: {...inputs}, modified: {...inputs} }
 */
const runSimulation = async (req, res, next) => {
  try {
    const { title, baseline, modified } = req.body;

    if (!baseline || !modified) {
      return res.status(400).json({
        success: false,
        message: 'Both baseline and modified input sets are required.',
      });
    }

    // Call AI service
    const aiResult = await aiService.runSimulation(baseline, modified);
    const result   = normalizeSimResult(aiResult);

    // Persist result
    const simulation = await SimulationResult.create({
      userId:          req.user._id,
      title:           title || `Simulation — ${new Date().toLocaleDateString()}`,
      baselineInputs:  baseline,
      modifiedInputs:  modified,
      baselineDemand:  result.baselineDemand,
      simulatedDemand: result.simulatedDemand,
      deltaPercent:    result.deltaPercent,
      deltaAbsolute:   result.deltaAbsolute,
      insightText:     result.insightText,
      riskBaseline:    result.riskBaseline,
      riskSimulated:   result.riskSimulated,
    });

    res.status(201).json({
      success: true,
      data: {
        id:              simulation._id,
        title:           simulation.title,
        baselineDemand:  result.baselineDemand,
        simulatedDemand: result.simulatedDemand,
        deltaPercent:    result.deltaPercent,
        deltaAbsolute:   result.deltaAbsolute,
        insightText:     result.insightText,
        riskBaseline:    result.riskBaseline,
        riskSimulated:   result.riskSimulated,
        createdAt:       simulation.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Get Simulation History ───────────────────────────────────────
/**
 * GET /api/simulation?page=1&limit=20
 */
const getSimulations = async (req, res, next) => {
  try {
    const page  = Math.max(1, parseInt(req.query.page)  || 1);
    const limit = Math.min(50, parseInt(req.query.limit) || 20);
    const skip  = (page - 1) * limit;

    const [simulations, total] = await Promise.all([
      SimulationResult.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-baselineInputs -modifiedInputs'), // omit heavy input blobs from list
      SimulationResult.countDocuments({ userId: req.user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: simulations,
      pagination: {
        total,
        page,
        limit,
        totalPages:  Math.ceil(total / limit),
        hasNextPage: page * limit < total,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ── Controller: Get Single Simulation ────────────────────────────────────────
/**
 * GET /api/simulation/:id
 */
const getSimulation = async (req, res, next) => {
  try {
    const simulation = await SimulationResult.findOne({
      _id:    req.params.id,
      userId: req.user._id,
    });

    if (!simulation) {
      return res.status(404).json({
        success: false,
        message: 'Simulation not found.',
      });
    }

    res.status(200).json({ success: true, data: simulation });
  } catch (err) {
    next(err);
  }
};

module.exports = { runSimulation, getSimulations, getSimulation };
