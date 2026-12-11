const User = require('../models/User');
const AppError = require('../utils/AppError');
const { signToken } = require('../utils/jwt');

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

  const token = signToken({ userId: user._id.toString(), role: user.role });

  return {
    user: user.toJSON(),
    token,
  };
}

module.exports = {
  registerUser,
};
