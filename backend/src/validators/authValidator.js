const validator = require('validator');

/**
 * Validate and sanitize user registration payload.
 */
function validateRegistrationInput(input = {}) {
  const errors = [];
  const rawName = typeof input.name === 'string' ? input.name.trim() : '';
  const rawEmail = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const rawPassword = typeof input.password === 'string' ? input.password : '';

  if (rawName.length < 2 || rawName.length > 80) {
    errors.push('Name must be between 2 and 80 characters.');
  }

  if (!validator.isEmail(rawEmail)) {
    errors.push('Please provide a valid email address.');
  }

  if (rawPassword.length < 6 || rawPassword.length > 128) {
    errors.push('Password must be between 6 and 128 characters.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      name: rawName,
      email: rawEmail,
      password: rawPassword,
    },
  };
}

/**
 * Validate and sanitize user login payload.
 */
function validateLoginInput(input = {}) {
  const errors = [];
  const rawEmail = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const rawPassword = typeof input.password === 'string' ? input.password : '';

  if (!validator.isEmail(rawEmail)) {
    errors.push('Please provide a valid email address.');
  }

  if (!rawPassword) {
    errors.push('Password is required.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      email: rawEmail,
      password: rawPassword,
    },
  };
}

module.exports = {
  validateRegistrationInput,
  validateLoginInput,
};
