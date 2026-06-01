/**
 * src/controllers/copilot.controller.js — AI Co-pilot Controller
 * Routes natural-language traffic questions to the Python AI service.
 */

const aiService  = require('../services/aiService');
const Prediction = require('../models/Prediction');

// ── Controller: Chat ──────────────────────────────────────────────────────────
/**
 * POST /api/copilot/chat
 * Body: { question: string, includeContext?: boolean }
 */
const chat = async (req, res, next) => {
  try {
    const { question, includeContext = true } = req.body;

    if (!question || question.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Question is required.',
      });
    }

    // ── Build Optional Context ────────────────────────────────────────────
    let context = {};

    if (includeContext) {
      // Attach the user's 5 most recent predictions as context
      const recentPredictions = await Prediction.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('geohash day timestamp roadType predictedDemand riskLevel weather');

      if (recentPredictions.length > 0) {
        context.recentPredictions = recentPredictions.map((p) => ({
          geohash:         p.geohash,
          day:             p.day,
          hour:            p.timestamp,
          roadType:        p.roadType,
          predictedDemand: p.predictedDemand,
          riskLevel:       p.riskLevel,
          weather:         p.weather,
        }));
      }

      // Also include aggregate stats as context
      const statsAgg = await Prediction.aggregate([
        { $match: { userId: req.user._id } },
        {
          $group: {
            _id:        null,
            avgDemand:  { $avg: '$predictedDemand' },
            totalCount: { $sum: 1 },
          },
        },
      ]);

      if (statsAgg.length > 0) {
        context.summary = {
          avgDemand:        parseFloat((statsAgg[0].avgDemand || 0).toFixed(2)),
          totalPredictions: statsAgg[0].totalCount || 0,
        };
      }
    }

    // ── Call AI Co-pilot ──────────────────────────────────────────────────
    const aiResponse = await aiService.chatWithCopilot(question.trim(), context);

    res.status(200).json({
      success: true,
      data: {
        question,
        answer:             aiResponse.answer          ?? aiResponse.response ?? aiResponse,
        followUpQuestions:  aiResponse.followUpQuestions ?? aiResponse.follow_up_questions ?? [],
        sources:            aiResponse.sources            ?? [],
        contextUsed:        includeContext,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { chat };
