/**
 * src/routes/prediction.routes.js — Prediction Routes
 * All routes require authentication.
 *
 * POST   /api/predictions          → predict
 * GET    /api/predictions          → getPredictions (paginated)
 * GET    /api/predictions/:id      → getPrediction
 * DELETE /api/predictions/:id      → deletePrediction
 */

const router = require('express').Router();
const { body } = require('express-validator');

const {
  predict,
  getPredictions,
  getPrediction,
  deletePrediction,
} = require('../controllers/prediction.controller');

const { authenticate } = require('../middleware/auth.middleware');

// Apply auth to all prediction routes
router.use(authenticate);

// ── Validation ────────────────────────────────────────────────────────────────
const predictionValidation = [
  body('geohash')
    .trim()
    .notEmpty().withMessage('Geohash is required'),

  body('day')
    .isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Day must be a valid weekday'),

  body('timestamp')
    .isInt({ min: 0, max: 23 }).withMessage('Timestamp must be an hour (0-23)'),

  body('roadType')
    .isIn(['Residential', 'Main Road', 'Highway', 'Junction', 'Market Area'])
    .withMessage('Invalid road type'),

  body('numberOfLanes')
    .isInt({ min: 1, max: 10 }).withMessage('Number of lanes must be between 1 and 10'),

  body('largeVehicles')
    .isFloat({ min: 0, max: 100 }).withMessage('Large vehicles percentage must be 0-100'),

  body('landmarks')
    .isInt({ min: 0 }).withMessage('Landmarks count must be a non-negative integer'),

  body('temperature')
    .isFloat().withMessage('Temperature must be a number'),

  body('weather')
    .isIn(['Clear', 'Cloudy', 'Rainy', 'Heavy Rain', 'Fog'])
    .withMessage('Invalid weather condition'),
];

// ── Routes ────────────────────────────────────────────────────────────────────
router.post('/',    predictionValidation, predict);
router.get('/',     getPredictions);
router.get('/:id',  getPrediction);
router.delete('/:id', deletePrediction);

module.exports = router;
