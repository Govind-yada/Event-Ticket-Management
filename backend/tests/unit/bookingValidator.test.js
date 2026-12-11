const { validateBookTicketsInput } = require('../../src/validators/bookingValidator');

describe('bookingValidator', () => {
  test('accepts whole integer >= 1', () => {
    expect(validateBookTicketsInput({ tickets: 1 })).toEqual({
      isValid: true,
      errors: [],
      value: { tickets: 1 },
    });
    expect(validateBookTicketsInput({ tickets: 4 })).toEqual({
      isValid: true,
      errors: [],
      value: { tickets: 4 },
    });
  });

  test('rejects zero, negative, decimal, boolean, and missing ticket counts', () => {
    for (const invalid of [0, -1, -5, 1.5, 2.25, 'abc', true, null, undefined]) {
      const result = validateBookTicketsInput({ tickets: invalid });
      expect(result.isValid).toBe(false);
    }
  });
});
