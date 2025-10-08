// File: src/middleware/errorHandler.js
// Generated: 2025-10-08 10:55:32 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_74quyvggi2xm


const logger = require('../utils/logger');

const { sendErrorResponse } = require('../utils/apiResponse');

/**
 * Global error handling middleware
 * Catches all errors from routes/controllers and sends standardized responses
 *
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */


const errorHandler = (err, req, res, next) => {
  // Log error with context
  logger.error('Error occurred', {
    error: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id || 'anonymous',
    timestamp: new Date().toISOString()
  });

  // Determine status code
  let statusCode = err.statusCode || err.status || 500;

  // Handle specific error types
  if (err.name === 'ValidationError') {
    statusCode = 400;
  } else if (err.name === 'CastError') {
    statusCode = 400;
  } else if (err.name === 'UnauthorizedError' || err.name === 'JsonWebTokenError') {
    statusCode = 401;
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
  } else if (err.code === 11000) {
    // MongoDB duplicate key error
    statusCode = 409;
  }

  // Prepare error message (don't expose internal errors in production)
  let message = err.message || 'Internal server error';

  if (process.env.NODE_ENV === 'production') {
    // In production, sanitize error messages
    if (statusCode === 500) {
      message = 'Internal server error';
    }

    // Handle MongoDB duplicate key error
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0];
      message = field ? `${field} already exists` : 'Duplicate entry';
    }

    // Handle validation errors
    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors || {}).map(e => e.message);
      message = errors.length > 0 ? errors.join(', ') : 'Validation failed';
    }

    // Handle cast errors
    if (err.name === 'CastError') {
      message = `Invalid ${err.path}: ${err.value}`;
    }
  }

  // Send error response using standardized format
  return sendErrorResponse(res, message, statusCode);
};

/**
 * Handle 404 - Route not found
 *
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */


const notFoundHandler = (req, res, next) => {
  logger.warn('Route not found', {
    path: req.path,
    method: req.method,
    ip: req.ip
  });

  const error = new Error(`Route not found: ${req.method} ${req.path}`);
  error.statusCode = 404;
  next(error);
};

/**
 * Async handler wrapper to catch async errors
 * Wraps async route handlers to automatically catch errors and pass to error middleware
 *
 * @param {Function} fn - Async function to wrap
 * @returns {Function} Express middleware function
 */


const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  errorHandler,
  notFoundHandler,
  asyncHandler
};
