// File: src/config/database.js
// Generated: 2025-10-08 10:55:20 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_dnwhfm5xewjc


const logger = require('../utils/logger');


const mongoose = require('mongoose');


const connectDB = async () => {
  const maxRetries = 5;
  const retryDelay = 5000;
  let retryCount = 0;

  const options = {
    maxPoolSize: 10,
    minPoolSize: 2,
    serverSelectionTimeoutMS: 5000,
    socketTimeoutMS: 45000,
    family: 4
  };

  while (retryCount < maxRetries) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI, options);

      logger.info('MongoDB connected successfully', {
        host: conn.connection.host,
        database: conn.connection.name,
        poolSize: options.maxPoolSize
      });

      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error', {
          error: err.message,
          stack: err.stack
        });
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected', {
          timestamp: new Date().toISOString()
        });
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected', {
          timestamp: new Date().toISOString()
        });
      });

      process.on('SIGINT', async () => {
        try {
          await mongoose.connection.close();
          logger.info('MongoDB connection closed through app termination');
          process.exit(0);
        } catch (err) {
          logger.error('Error closing MongoDB connection', {
            error: err.message
          });
          process.exit(1);
        }
      });

      return conn;
    } catch (error) {
      retryCount++;
      logger.error('MongoDB connection failed', {
        attempt: retryCount,
        maxRetries: maxRetries,
        error: error.message,
        stack: error.stack
      });

      if (retryCount >= maxRetries) {
        logger.error('Max MongoDB connection retries reached', {
          attempts: retryCount
        });
        throw new Error(`Failed to connect to MongoDB after ${maxRetries} attempts`);
      }

      logger.info('Retrying MongoDB connection', {
        nextAttempt: retryCount + 1,
        delayMs: retryDelay
      });

      await new Promise(resolve => setTimeout(resolve, retryDelay));
    }
  }
};

module.exports = mongoose;
module.exports.connectDB = connectDB;
