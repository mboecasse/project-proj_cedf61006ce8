// File: tests/setup.js
// Generated: 2025-10-08 10:55:34 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_xoyqkq4gqug8


const logger = require('../src/utils/logger');


const mongoose = require('mongoose');

const { MongoMemoryServer } = require('mongodb-memory-server');


let mongoServer;

/**
 * Connect to in-memory MongoDB instance for testing
 * @returns {Promise<void>}
 */


const connectTestDatabase = async () => {
  try {
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    logger.info('Test database connected', { uri: mongoUri });
  } catch (error) {
    logger.error('Failed to connect to test database', {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Clear all collections in test database
 * @returns {Promise<void>}
 */


const clearTestDatabase = async () => {
  try {
    const collections = mongoose.connection.collections;

    for (const key in collections) {
      const collection = collections[key];
      await collection.deleteMany({});
    }

    logger.debug('Test database cleared');
  } catch (error) {
    logger.error('Failed to clear test database', {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

/**
 * Disconnect from test database and stop MongoDB instance
 * @returns {Promise<void>}
 */


const disconnectTestDatabase = async () => {
  try {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();

    if (mongoServer) {
      await mongoServer.stop();
    }

    logger.info('Test database disconnected');
  } catch (error) {
    logger.error('Failed to disconnect from test database', {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};

// Jest setup hooks
beforeAll(async () => {
  await connectTestDatabase();
});

afterEach(async () => {
  await clearTestDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
});

// Global test utilities
global.testUtils = {
  /**
   * Create a mock request object
   * @param {Object} options - Request options
   * @returns {Object} Mock request
   */
  mockRequest: (options = {}) => {
    return {
      body: options.body || {},
      params: options.params || {},
      query: options.query || {},
      headers: options.headers || {},
      user: options.user || null,
      ...options,
    };
  },

  /**
   * Create a mock response object
   * @returns {Object} Mock response
   */
  mockResponse: () => {
    const res = {};
    res.status = jest.fn().mockReturnValue(res);
    res.json = jest.fn().mockReturnValue(res);
    res.send = jest.fn().mockReturnValue(res);
    return res;
  },

  /**
   * Create a mock next function
   * @returns {Function} Mock next
   */
  mockNext: () => {
    return jest.fn();
  },

  /**
   * Wait for a specified time
   * @param {number} ms - Milliseconds to wait
   * @returns {Promise<void>}
   */
  wait: (ms) => {
    return new Promise((resolve) => setTimeout(resolve, ms));
  },
};

// Suppress console output during tests unless explicitly needed
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-testing-only';
process.env.JWT_EXPIRE = '1h';

module.exports = {
  connectTestDatabase,
  clearTestDatabase,
  disconnectTestDatabase,
};
