/**
 * src/routes/copilot.routes.js — AI Co-pilot Routes
 * All routes require authentication.
 *
 * POST /api/copilot/chat → chat
 */

const router = require('express').Router();
const { body } = require('express-validator');

const { chat } = require('../controllers/copilot.controller');
const { authenticate } = require('../middleware/auth.middleware');

// Apply auth to all copilot routes
router.use(authenticate);

// ── Validation ────────────────────────────────────────────────────────────────
const chatValidation = [
  body('question')
    .trim()
    .notEmpty().withMessage('Question is required')
    .isLength({ max: 1000 }).withMessage('Question cannot exceed 1000 characters'),

  body('includeContext')
    .optional()
    .isBoolean().withMessage('includeContext must be a boolean'),
];

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/chat', chatValidation, chat);

module.exports = router;
