// File: src/routes/index.js
// Generated: 2025-10-08 10:55:08 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_cbqagpdt4x71


const express = require('express');


const logger = require('../utils/logger');


const postRoutes = require('./postRoutes');


const router = express.Router();

router.use((req, res, next) => {
  logger.info('API request received', {
    method: req.method,
    path: req.path,
    ip: req.ip,
    userAgent: req.get('user-agent')
  });
  next();
});

router.use('/posts', postRoutes);

router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    },
    message: 'API is running'
  });
});

router.use('*', (req, res) => {
  logger.warn('Route not found', {
    method: req.method,
    path: req.originalUrl,
    ip: req.ip
  });
  res.status(404).json({
    success: false,
    error: 'Route not found'
  });
});

module.exports = router;
