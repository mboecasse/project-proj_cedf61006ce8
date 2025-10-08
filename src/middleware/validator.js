// File: src/middleware/validator.js
// Generated: 2025-10-08 10:55:26 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_lrvs7cibalie


const ApiError = require('../utils/apiError');


const logger = require('../utils/logger');

const { validationResult } = require('express-validator');


const validate = (validations) => {
  return async (req, res, next) => {
    try {
      for (let validation of validations) {
        const result = await validation.run(req);
        if (!result.isEmpty()) {
          break;
        }
      }

      const errors = validationResult(req);
      if (errors.isEmpty()) {
        return next();
      }

      const extractedErrors = errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg,
        value: err.value
      }));

      logger.warn('Validation failed', {
        path: req.path,
        method: req.method,
        errors: extractedErrors,
        ip: req.ip
      });

      throw new ApiError(400, 'Validation failed', extractedErrors);
    } catch (error) {
      if (error instanceof ApiError) {
        return next(error);
      }

      logger.error('Validation middleware error', {
        error: error.message,
        stack: error.stack,
        path: req.path,
        method: req.method
      });

      next(new ApiError(500, 'Validation processing failed'));
    }
  };
};

module.exports = validate;
