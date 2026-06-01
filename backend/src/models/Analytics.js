/**
 * src/models/Analytics.js — Mongoose Analytics Model
 * Stores daily aggregated traffic statistics for dashboard queries.
 */

const mongoose = require('mongoose');

const zoneSchema = new mongoose.Schema(
  {
    geohash: { type: String, required: true },
    demand:  { type: Number, required: true },
    riskLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true,
    },
  },
  { _id: false }
);

const analyticsSchema = new mongoose.Schema(
  {
    // One document per calendar day (UTC midnight)
    date: {
      type: Date,
      required: true,
      unique: true,
      index: true,
    },

    avgDemand: {
      type: Number,
      default: 0,
    },

    peakDemand: {
      type: Number,
      default: 0,
    },

    topZones: {
      type: [zoneSchema],
      default: [],
    },

    // e.g. { Clear: 150, Rainy: 40 }
    weatherBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // e.g. { Highway: 80, Residential: 120 }
    roadTypeBreakdown: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // e.g. { Low: 60, Medium: 80, High: 40, Critical: 10 }
    riskDistribution: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

const Analytics = mongoose.model('Analytics', analyticsSchema);

module.exports = Analytics;
