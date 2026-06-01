/**
 * src/routes/report.routes.js — Report Routes
 * All routes require authentication.
 *
 * POST /api/reports/generate      → generateReport
 * GET  /api/reports               → getReports (list)
 * GET  /api/reports/:id/download  → downloadReport (PDF stream)
 */

const router = require('express').Router();
const { body } = require('express-validator');

const {
  generateReport,
  getReports,
  downloadReport,
} = require('../controllers/report.controller');

const { authenticate } = require('../middleware/auth.middleware');

// Apply auth to all report routes
router.use(authenticate);

// ── Validation ────────────────────────────────────────────────────────────────
const generateValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),

  body('type')
    .optional()
    .isIn(['daily', 'weekly', 'custom']).withMessage('Type must be daily, weekly, or custom'),
];

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/generate',          generateValidation, generateReport);
router.get('/',                   getReports);
router.get('/:id/download',       downloadReport);

module.exports = router;
