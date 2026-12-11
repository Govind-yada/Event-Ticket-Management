const jwt = require('jsonwebtoken');
const { getEnvConfig } = require('../config/env');
const AppError = require('./AppError');

/**
 * Sign a JWT token for an authenticated user.
 */
function signToken(payload) {
  const { jwtSecret, jwtExpiresIn } = getEnvConfig();
  if (!jwtSecret) {
    throw new AppError('JWT configuration error.', 500);
  }

  return jwt.sign(payload, jwtSecret, { expiresIn: jwtExpiresIn });
}

/**
 * Verify and decode a JWT token.
 */
function verifyToken(token) {
  const { jwtSecret } = getEnvConfig();
  if (!jwtSecret) {
    throw new AppError('JWT configuration error.', 500);
  }

  return jwt.verify(token, jwtSecret);
}

module.exports = {
  signToken,
  verifyToken,
};
