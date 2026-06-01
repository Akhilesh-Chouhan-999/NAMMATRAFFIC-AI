/**
 * src/models/Prediction.js — Mongoose Prediction Model
 * Stores each traffic demand prediction with SHAP values and recommendations.
 */

const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    // ── Input Features ──────────────────────────────────────────────────────
    geohash: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    day: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    },

    timestamp: {
      type: Number, // hour of day 0-23
      required: true,
      min: 0,
      max: 23,
    },

    roadType: {
      type: String,
      required: true,
      enum: ['Residential', 'Main Road', 'Highway', 'Junction', 'Market Area'],
    },

    numberOfLanes: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },

    largeVehicles: {
      type: Number, // percentage 0-100
      required: true,
      min: 0,
      max: 100,
    },

    landmarks: {
      type: Number, // count of nearby landmarks
      required: true,
      min: 0,
    },

    temperature: {
      type: Number, // Celsius
      required: true,
    },

    weather: {
      type: String,
      required: true,
      enum: ['Clear', 'Cloudy', 'Rainy', 'Heavy Rain', 'Fog'],
    },

    // ── Prediction Outputs ──────────────────────────────────────────────────
    predictedDemand: {
      type: Number,
      required: true,
    },

    riskLevel: {
      type: String,
      required: true,
      enum: ['Low', 'Medium', 'High', 'Critical'],
    },

    shapValues: {
      type: mongoose.Schema.Types.Mixed, // {feature: shapValue, ...}
      default: {},
    },

    recommendations: {
      type: [String],
      default: [],
    },

    modelUsed: {
      type: String,
      default: 'XGBoost',
    },

    confidence: {
      type: Number, // 0.0 – 1.0
      min: 0,
      max: 1,
      default: null,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

// Compound index for efficient analytics queries
predictionSchema.index({ userId: 1, createdAt: -1 });
predictionSchema.index({ geohash: 1, day: 1, timestamp: 1 });

const Prediction = mongoose.model('Prediction', predictionSchema);

module.exports = Prediction;
