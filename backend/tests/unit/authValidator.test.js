const { validateRegistrationInput, validateLoginInput } = require('../../src/validators/authValidator');

describe('authValidator', () => {
  describe('validateRegistrationInput', () => {
    test('accepts valid registration data and normalizes email', () => {
      const result = validateRegistrationInput({
        name: '  Alice Johnson  ',
        email: '  Alice@Example.COM ',
        password: 'Password123!',
      });

      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual([]);
      expect(result.value).toEqual({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        password: 'Password123!',
      });
    });

    test('rejects invalid email address', () => {
      const result = validateRegistrationInput({
        name: 'Alice',
        email: 'not-an-email',
        password: 'Password123!',
      });

      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('Please provide a valid email address.');
    });

    test('rejects short password and empty name', () => {
      const result = validateRegistrationInput({
        name: ' ',
        email: 'alice@example.com',
        password: '123',
      });

      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('validateLoginInput', () => {
    test('rejects missing email or password', () => {
      const result = validateLoginInput({ email: '', password: '' });
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThanOrEqual(2);
    });
  });
});
