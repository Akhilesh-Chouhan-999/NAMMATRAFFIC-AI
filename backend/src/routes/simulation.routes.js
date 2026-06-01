/**
 * src/routes/simulation.routes.js — Simulation Routes
 * All routes require authentication.
 *
 * POST /api/simulation/run    → runSimulation
 * GET  /api/simulation        → getSimulations (paginated history)
 * GET  /api/simulation/:id    → getSimulation (single)
 */

const router = require('express').Router();
const { body } = require('express-validator');

const {
  runSimulation,
  getSimulations,
  getSimulation,
} = require('../controllers/simulation.controller');

const { authenticate } = require('../middleware/auth.middleware');

// Apply auth to all simulation routes
router.use(authenticate);

// ── Validation ────────────────────────────────────────────────────────────────
const simulationValidation = [
  body('baseline')
    .notEmpty().withMessage('Baseline input set is required')
    .isObject().withMessage('Baseline must be an object'),

  body('modified')
    .notEmpty().withMessage('Modified input set is required')
    .isObject().withMessage('Modified must be an object'),

  body('title')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
];

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/run', simulationValidation, runSimulation);
router.get('/',     getSimulations);
router.get('/:id',  getSimulation);

module.exports = router;
