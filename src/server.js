// File: src/server.js
// Generated: 2025-10-08 10:55:59 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_3gevuy2pwlfr


const app = require('./app');


const logger = require('./utils/logger');


const mongoose = require('./config/database');

const { PORT, NODE_ENV } = require('./config/env');


let server;


const startServer = async () => {
  try {
    await mongoose.connection.asPromise();
    logger.info('MongoDB connected successfully', {
      host: mongoose.connection.host,
      name: mongoose.connection.name
    });

    server = app.listen(PORT, () => {
      logger.info('Server started successfully', {
        port: PORT,
        environment: NODE_ENV,
        nodeVersion: process.version
      });
    });

    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        logger.error('Port already in use', { port: PORT, error: error.message });
      } else {
        logger.error('Server error', { error: error.message, stack: error.stack });
      }
      process.exit(1);
    });

  } catch (error) {
    logger.error('Failed to start server', {
      error: error.message,
      stack: error.stack
    });
    process.exit(1);
  }
};


const gracefulShutdown = async (signal) => {
  logger.info('Shutdown signal received', { signal });

  if (server) {
    server.close(async () => {
      logger.info('HTTP server closed');

      try {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
        process.exit(0);
      } catch (error) {
        logger.error('Error closing MongoDB connection', {
          error: error.message,
          stack: error.stack
        });
        process.exit(1);
      }
    });

    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  } else {
    process.exit(0);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Promise Rejection', {
    reason: reason,
    promise: promise
  });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', {
    error: error.message,
    stack: error.stack
  });
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

startServer();
