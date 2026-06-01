/**
 * src/services/aiService.js — Python FastAPI AI Service Client
 * Wraps all HTTP calls to the AI microservice with consistent error handling.
 */

const axios = require('axios');

const BASE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const TIMEOUT_MS = 30000; // 30 seconds

// Shared axios instance
const aiClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Response / Error Interceptors ─────────────────────────────────────────────
aiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNREFUSED') {
      const serviceErr = new Error('AI service is unavailable. Please try again later.');
      serviceErr.statusCode = 503;
      return Promise.reject(serviceErr);
    }

    if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
      const timeoutErr = new Error('AI service timed out. Please try again.');
      timeoutErr.statusCode = 504;
      return Promise.reject(timeoutErr);
    }

    // Surface the AI service's own error message if available
    const message =
      error.response?.data?.detail ||
      error.response?.data?.message ||
      error.message ||
      'Unknown error from AI service';

    const wrappedErr = new Error(message);
    wrappedErr.statusCode = error.response?.status || 500;
    return Promise.reject(wrappedErr);
  }
);

// ── Service Methods ───────────────────────────────────────────────────────────

/**
 * Run a single traffic demand prediction.
 * @param {Object} inputs — feature set matching FastAPI's PredictRequest schema
 * @returns {Object} prediction result with demand, risk, confidence
 */
const predictSingle = async (inputs) => {
  const { data } = await aiClient.post('/predict', inputs);
  return data;
};

/**
 * Compute SHAP explanation for a set of inputs.
 * @param {Object} inputs — same feature set as predictSingle
 * @returns {Object} SHAP values map and top contributing features
 */
const explainPrediction = async (inputs) => {
  const { data } = await aiClient.post('/explain', inputs);
  return data;
};

/**
 * Run a what-if simulation comparing baseline vs. modified inputs.
 * @param {Object} baseline — original input feature set
 * @param {Object} modified — altered input feature set
 * @returns {Object} { baselineDemand, simulatedDemand, deltaPercent, insightText, ... }
 */
const runSimulation = async (baseline, modified) => {
  const { data } = await aiClient.post('/simulate', { baseline, modified });
  return data;
};

/**
 * Fetch aggregated heatmap demand data for a specific day/hour.
 * @param {string} day  — e.g. 'Monday'
 * @param {number} timestamp — hour of day 0-23
 * @returns {Array} array of { geohash, demand, riskLevel } objects
 */
const getHeatmapData = async (day, timestamp) => {
  const { data } = await aiClient.get('/heatmap', {
    params: { day, timestamp },
  });
  return data;
};

/**
 * Generate actionable traffic management recommendations.
 * @param {Object} demandData — demand context (predictions, risk levels, zones)
 * @returns {Array<string>} list of recommendation strings
 */
const getRecommendations = async (demandData) => {
  const { data } = await aiClient.post('/recommend', demandData);
  return data;
};

/**
 * Chat with the AI traffic co-pilot.
 * @param {string} question  — user's natural-language question
 * @param {Object} [context] — optional recent prediction/analytics context
 * @returns {Object} { answer, sources, followUpQuestions }
 */
const chatWithCopilot = async (question, context = {}) => {
  const { data } = await aiClient.post('/copilot/chat', { question, context });
  return data;
};

module.exports = {
  predictSingle,
  explainPrediction,
  runSimulation,
  getHeatmapData,
  getRecommendations,
  chatWithCopilot,
};
