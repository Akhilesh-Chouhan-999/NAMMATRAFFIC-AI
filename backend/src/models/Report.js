/**
 * src/models/Report.js — Mongoose Report Model
 * Stores generated PDF reports as binary buffers alongside metadata.
 */

const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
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

    type: {
      type: String,
      enum: {
        values: ['daily', 'weekly', 'custom'],
        message: 'Report type must be daily, weekly, or custom',
      },
      required: true,
    },

    // Snapshot of analytics / prediction data used to build this report
    dataSnapshot: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    // Binary PDF stored directly in MongoDB (suitable for moderate file sizes)
    pdfBuffer: {
      type: Buffer,
      required: true,
    },
  },
  {
    timestamps: { createdAt: 'createdAt', updatedAt: false },
  }
);

reportSchema.index({ userId: 1, createdAt: -1 });

const Report = mongoose.model('Report', reportSchema);

module.exports = Report;
