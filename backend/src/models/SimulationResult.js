/**
 * src/models/SimulationResult.js — Mongoose Simulation Result Model
 * Stores what-if scenario comparisons between baseline and modified inputs.
 */

const mongoose = require('mongoose');

const simulationResultSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },

    // ── Scenario Inputs ─────────────────────────────────────────────────────
    baselineInputs: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    modifiedInputs: {
      type: mongoose.Schema.Types.Mixed,
      required: true,
    },

    // ── Computed Results ────────────────────────────────────────────────────
    baselineDemand: {
      type: Number,
      required: true,
    },

    simulatedDemand: {
      type: Number,
      required: true,
    },

    deltaPercent: {
      type: Number, // e.g. +12.5 means 12.5% increase
      required: true,
    },

    deltaAbsolute: {
      type: Number, // absolute demand difference
      required: true,
    },

    insightText: {
      type: String,
      default: '',
    },

    riskBaseline: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true,
    },

    riskSimulated: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

simulationResultSchema.index({ userId: 1, createdAt: -1 });

const SimulationResult = mongoose.model('SimulationResult', simulationResultSchema);

module.exports = SimulationResult;
