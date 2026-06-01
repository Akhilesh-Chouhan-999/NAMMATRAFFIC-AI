/**
 * src/middleware/errorHandler.js — Centralised Express Error Handler
 * Must be mounted LAST (after all routes) in server.js.
 */

const errorHandler = (err, req, res, _next) => {
  // Log the full error for server-side debugging
  console.error(`[ERROR] ${req.method} ${req.originalUrl}`);
  console.error(err.stack || err.message || err);

  // Determine HTTP status code
  let statusCode = err.statusCode || err.status || 500;

  // Mongoose validation errors → 400
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(statusCode).json({
      success: false,
      message: messages.join(', '),
    });
  }

  // Mongoose duplicate key error → 409
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    return res.status(statusCode).json({
      success: false,
      message: `Duplicate value for '${field}'. Please use a different value.`,
    });
  }

  // Mongoose CastError (invalid ObjectId) → 400
  if (err.name === 'CastError') {
    statusCode = 400;
    return res.status(statusCode).json({
      success: false,
      message: `Invalid value for field '${err.path}'.`,
    });
  }

  // Generic response
  const response = {
    success: false,
    message: err.message || 'Internal Server Error',
  };

  // Include stack trace only in development
  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorHandler;
