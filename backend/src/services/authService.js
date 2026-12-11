const User = require('../models/User');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt');

/**
 * Build standardized auth payload with signed JWT and sanitized user.
 */
function buildAuthResponse(user) {
  const token = signToken({ userId: user._id.toString(), role: user.role });
  return {
    user: user.toJSON(),
    token,
  };
}

/**
 * Register a standard user account. Admin self-registration is strictly blocked.
 */
async function registerUser({ name, email, password }) {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email is already registered.', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
    role: 'user',
  });

  return buildAuthResponse(user);
}

/**
 * Authenticate an existing user by email and password.
 */
async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid email or password.', 401);
  }

  return buildAuthResponse(user);
}

module.exports = {
  registerUser,
  loginUser,
};
