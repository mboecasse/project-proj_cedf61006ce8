// File: src/middleware/rateLimiter.js
// Generated: 2025-10-08 10:55:11 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_1wpt2vvd3ayh


const logger = require('../utils/logger');


const rateLimit = require('express-rate-limit');


const createRateLimiter = (options = {}) => {
  const {
    windowMs = 15 * 60 * 1000,
    max = 100,
    message = 'Too many requests from this IP, please try again later',
    standardHeaders = true,
    legacyHeaders = false,
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
    keyGenerator = (req) => req.ip,
    handler = (req, res) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        path: req.path,
        method: req.method,
        userAgent: req.get('user-agent')
      });
      res.status(429).json({
        success: false,
        error: message
      });
    }
  } = options;

  return rateLimit({
    windowMs,
    max,
    message,
    standardHeaders,
    legacyHeaders,
    skipSuccessfulRequests,
    skipFailedRequests,
    keyGenerator,
    handler,
    skip: (req) => {
      if (req.path === '/health' || req.path === '/api/health') {
        return true;
      }
      return false;
    }
  });
};


const generalLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests from this IP, please try again after 15 minutes'
});


const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: 'Too many authentication attempts, please try again after 15 minutes',
  skipSuccessfulRequests: true
});


const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: 'API rate limit exceeded, please try again after 15 minutes'
});


const strictLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: 'Too many requests, please try again after 1 hour'
});

module.exports = {
  createRateLimiter,
  generalLimiter,
  authLimiter,
  apiLimiter,
  strictLimiter
};
