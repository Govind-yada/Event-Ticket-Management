const dotenv = require('dotenv');

dotenv.config();

/**
 * Resolve runtime configuration from environment variables.
 * Never provides hardcoded fallback production secrets.
 */
function getEnvConfig() {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const port = Number(process.env.PORT) || 5000;
  const mongoUri =
    nodeEnv === 'test'
      ? process.env.MONGO_URI_TEST || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/event_booking_test'
      : process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/event_booking_dev';

  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1d';
  const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';

  return {
    nodeEnv,
    port,
    mongoUri,
    jwtSecret,
    jwtExpiresIn,
    corsOrigin,
  };
}

module.exports = { getEnvConfig };
