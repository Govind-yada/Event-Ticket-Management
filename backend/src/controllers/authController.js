const authService = require('../services/authService');
const { validateRegistrationInput } = require('../validators/authValidator');
const AppError = require('../utils/AppError');

/**
 * Handle POST /api/auth/register.
 */
async function register(req, res, next) {
  try {
    const validation = validateRegistrationInput(req.body);
    if (!validation.isValid) {
      throw new AppError(validation.errors[0], 400, validation.errors);
    }

    const result = await authService.registerUser(validation.value);
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  register,
};
