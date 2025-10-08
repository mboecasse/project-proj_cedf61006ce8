// File: src/config/env.js
// Generated: 2025-10-08 10:55:14 UTC
// Project ID: proj_cedf61006ce8
// Task ID: task_mpgb1w3wuwqz


const dotenv = require('dotenv');


const path = require('path');

dotenv.config({ path: path.join(__dirname, '../../.env') });


const requiredEnvVars = [
  'NODE_ENV',
  'PORT',
  'MONGODB_URI',
  'JWT_SECRET',
  'JWT_EXPIRES_IN'
];


const optionalEnvVars = {
  LOG_LEVEL: 'info',
  CORS_ORIGIN: '*',
  RATE_LIMIT_WINDOW_MS: '900000',
  RATE_LIMIT_MAX_REQUESTS: '100',
  BCRYPT_ROUNDS: '12'
};


function validateEnv() {
  const missing = [];
  const invalid = [];

  for (const envVar of requiredEnvVars) {
    if (!process.env[envVar]) {
      missing.push(envVar);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
      'Please check your .env file and ensure all required variables are set.'
    );
  }

  if (process.env.PORT && isNaN(parseInt(process.env.PORT, 10))) {
    invalid.push('PORT must be a valid number');
  }

  if (process.env.BCRYPT_ROUNDS && isNaN(parseInt(process.env.BCRYPT_ROUNDS, 10))) {
    invalid.push('BCRYPT_ROUNDS must be a valid number');
  }

  if (process.env.RATE_LIMIT_WINDOW_MS && isNaN(parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10))) {
    invalid.push('RATE_LIMIT_WINDOW_MS must be a valid number');
  }

  if (process.env.RATE_LIMIT_MAX_REQUESTS && isNaN(parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10))) {
    invalid.push('RATE_LIMIT_MAX_REQUESTS must be a valid number');
  }

  const validNodeEnvs = ['development', 'production', 'test'];
  if (!validNodeEnvs.includes(process.env.NODE_ENV)) {
    invalid.push(`NODE_ENV must be one of: ${validNodeEnvs.join(', ')}`);
  }

  if (process.env.JWT_SECRET && process.env.JWT_SECRET.length < 32) {
    invalid.push('JWT_SECRET must be at least 32 characters long for security');
  }

  if (invalid.length > 0) {
    throw new Error(
      `Invalid environment variable values:\n${invalid.join('\n')}`
    );
  }
}


function setDefaults() {
  for (const [key, defaultValue] of Object.entries(optionalEnvVars)) {
    if (!process.env[key]) {
      process.env[key] = defaultValue;
    }
  }
}

validateEnv();
setDefaults();

module.exports = {
  nodeEnv: process.env.NODE_ENV,
  port: parseInt(process.env.PORT, 10),
  mongodb: {
    uri: process.env.MONGODB_URI
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN
  },
  bcrypt: {
    rounds: parseInt(process.env.BCRYPT_ROUNDS, 10)
  },
  cors: {
    origin: process.env.CORS_ORIGIN
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10),
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10)
  },
  logging: {
    level: process.env.LOG_LEVEL
  },
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test'
};
