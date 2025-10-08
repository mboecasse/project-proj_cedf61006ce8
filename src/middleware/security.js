// File: src/middleware/security.js
// Generated: 2025-10-08 10:55:35 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_seuvr3e7hmrf


const config = require('../config/env');


const cors = require('cors');


const helmet = require('helmet');


const logger = require('../utils/logger');


const mongoSanitize = require('express-mongo-sanitize');


const rateLimit = require('express-rate-limit');


const xss = require('xss-clean');

/**
 * Configure CORS options based on environment
 * @returns {Object} CORS configuration
 */


const getCorsOptions = () => {
  const allowedOrigins = config.cors.allowedOrigins || ['http://localhost:3000'];

  return {
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        callback(null, true);
      } else {
        logger.warn('CORS blocked request', { origin });
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
  };
};

/**
 * Configure rate limiting to prevent abuse
 * @returns {Object} Rate limiter middleware
 */


const createRateLimiter = () => {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
      success: false,
      error: 'Too many requests from this IP, please try again later'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logger.warn('Rate limit exceeded', {
        ip: req.ip,
        path: req.path,
        method: req.method
      });
      res.status(429).json({
        success: false,
        error: 'Too many requests from this IP, please try again later'
      });
    }
  });
};

/**
 * Configure Helmet security headers
 * @returns {Object} Helmet configuration
 */


const getHelmetConfig = () => {
  return {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
        fontSrc: ["'self'"],
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: true,
    crossOriginOpenerPolicy: true,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    dnsPrefetchControl: { allow: false },
    frameguard: { action: 'deny' },
    hidePoweredBy: true,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    },
    ieNoOpen: true,
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xssFilter: true
  };
};

/**
 * Apply all security middleware to Express app
 * @param {Object} app - Express application instance
 */


const applySecurityMiddleware = (app) => {
  try {
    logger.info('Applying security middleware');

    app.use(helmet(getHelmetConfig()));
    logger.debug('Helmet security headers configured');

    app.use(cors(getCorsOptions()));
    logger.debug('CORS configured', {
      allowedOrigins: config.cors.allowedOrigins
    });

    app.use(xss());
    logger.debug('XSS protection enabled');

    app.use(mongoSanitize({
      replaceWith: '_',
      onSanitize: ({ req, key }) => {
        logger.warn('MongoDB injection attempt detected', {
          ip: req.ip,
          key,
          path: req.path
        });
      }
    }));
    logger.debug('MongoDB sanitization enabled');

    app.use(createRateLimiter());
    logger.debug('Rate limiting configured');

    app.use((req, res, next) => {
      res.removeHeader('X-Powered-By');
      next();
    });

    app.disable('x-powered-by');

    logger.info('Security middleware applied successfully');
  } catch (error) {
    logger.error('Failed to apply security middleware', {
      error: error.message,
      stack: error.stack
    });
    throw error;
  }
};

/**
 * Middleware to log security-related request information
 */


const securityLogger = (req, res, next) => {
  const securityInfo = {
    ip: req.ip,
    method: req.method,
    path: req.path,
    userAgent: req.get('user-agent'),
    referer: req.get('referer'),
    timestamp: new Date().toISOString()
  };

  logger.debug('Request security info', securityInfo);
  next();
};

/**
 * Middleware to sanitize request body, query, and params
 */


const sanitizeInput = (req, res, next) => {
  try {
    if (req.body && typeof req.body === 'object') {
      req.body = JSON.parse(JSON.stringify(req.body));
    }

    if (req.query && typeof req.query === 'object') {
      req.query = JSON.parse(JSON.stringify(req.query));
    }

    if (req.params && typeof req.params === 'object') {
      req.params = JSON.parse(JSON.stringify(req.params));
    }

    next();
  } catch (error) {
    logger.error('Input sanitization failed', {
      error: error.message,
      path: req.path
    });
    next(error);
  }
};

module.exports = {
  applySecurityMiddleware,
  securityLogger,
  sanitizeInput,
  rateLimiter: createRateLimiter()
};
