// File: src/routes/healthRoutes.js
// Generated: 2025-10-08 10:55:10 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_35snx2n9o4kt

    const mongoose = require('../config/database');


const express = require('express');


const logger = require('../utils/logger');


const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const healthCheck = {
      uptime: process.uptime(),
      message: 'OK',
      timestamp: Date.now(),
      environment: process.env.NODE_ENV || 'development'
    };

    logger.info('Health check performed', {
      uptime: healthCheck.uptime,
      timestamp: healthCheck.timestamp
    });

    res.status(200).json({
      success: true,
      data: healthCheck,
      message: 'Service is healthy'
    });
  } catch (error) {
    logger.error('Health check failed', {
      error: error.message,
      stack: error.stack
    });

    res.status(503).json({
      success: false,
      error: 'Service unavailable'
    });
  }
});

router.get('/ready', async (req, res) => {
  try {

    const isDbConnected = mongoose.connection.readyState === 1;

    if (!isDbConnected) {
      logger.warn('Readiness check failed - database not connected', {
        readyState: mongoose.connection.readyState
      });

      return res.status(503).json({
        success: false,
        error: 'Database not ready'
      });
    }

    logger.info('Readiness check passed');

    res.status(200).json({
      success: true,
      data: {
        database: 'connected',
        status: 'ready'
      },
      message: 'Service is ready'
    });
  } catch (error) {
    logger.error('Readiness check failed', {
      error: error.message,
      stack: error.stack
    });

    res.status(503).json({
      success: false,
      error: 'Service not ready'
    });
  }
});

module.exports = router;
