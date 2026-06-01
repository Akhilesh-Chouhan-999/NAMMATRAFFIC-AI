/**
 * server.js — NammaTraffic AI Express Entry Point
 * Bootstraps the API server: middleware, routes, error handling.
 */

require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const connectDB = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');

// ── Route Imports ─────────────────────────────────────────────────────────────
const authRoutes       = require('./src/routes/auth.routes');
const predictionRoutes = require('./src/routes/prediction.routes');
const analyticsRoutes  = require('./src/routes/analytics.routes');
const simulationRoutes = require('./src/routes/simulation.routes');
const reportRoutes     = require('./src/routes/report.routes');
const copilotRoutes    = require('./src/routes/copilot.routes');

// ── Connect to Database ───────────────────────────────────────────────────────
connectDB();

// ── App Initialisation ────────────────────────────────────────────────────────
const app = express();

// ── Security Middleware ───────────────────────────────────────────────────────
app.use(helmet());

app.use(
  cors({
    origin: process.env.FRONTEND_URL || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ── Rate Limiting ─────────────────────────────────────────────────────────────
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests, please try again after 15 minutes.',
  },
});
app.use(limiter);

// ── General Middleware ────────────────────────────────────────────────────────
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Health Check ──────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'NammaTraffic AI Backend is healthy',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV,
  });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/analytics',   analyticsRoutes);
app.use('/api/simulation',  simulationRoutes);
app.use('/api/reports',     reportRoutes);
app.use('/api/copilot',     copilotRoutes);

// ── 404 Fallback ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// ── Centralised Error Handler ─────────────────────────────────────────────────
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚦 NammaTraffic AI Backend running on port ${PORT}`);
  console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Health URL  : http://localhost:${PORT}/health\n`);
});

module.exports = app; // for testing
