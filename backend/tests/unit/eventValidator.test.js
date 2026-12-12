const {
  validateCreateEventInput,
  validateUpdateEventInput,
  validateAddSeatsInput,
  validateSearchQuery,
} = require('../../src/validators/eventValidator');

describe('eventValidator', () => {
  const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  test('accepts valid create event payload and normalizes eventCode', () => {
    const result = validateCreateEventInput({
      eventCode: ' evt-2027-01 ',
      name: 'Tech Summit',
      venue: 'Convention Center',
      category: 'Conference',
      dateTime: futureDate,
      ticketPrice: 99.5,
      availableSeats: 200,
    });

    expect(result.isValid).toBe(true);
    expect(result.value.eventCode).toBe('EVT-2027-01');
  });

  test('rejects negative ticketPrice, decimal seats, and past event date', () => {
    const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
    const result = validateCreateEventInput({
      eventCode: 'EVT-BAD',
      name: 'Bad Event',
      venue: 'Hall A',
      category: 'Music',
      dateTime: pastDate,
      ticketPrice: -10,
      availableSeats: 12.5,
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.length).toBeGreaterThanOrEqual(3);
  });

  test('rejects invalid update payload with empty update or negative price', () => {
    expect(validateUpdateEventInput({}).isValid).toBe(false);
    expect(validateUpdateEventInput({ ticketPrice: -5 }).isValid).toBe(false);
    expect(validateUpdateEventInput({ availableSeats: 1.5 }).isValid).toBe(false);
  });

  test('validates add-seats requires positive whole integer', () => {
    expect(validateAddSeatsInput({ seats: 0 }).isValid).toBe(false);
    expect(validateAddSeatsInput({ seats: -5 }).isValid).toBe(false);
    expect(validateAddSeatsInput({ seats: 2.5 }).isValid).toBe(false);
    expect(validateAddSeatsInput({ seats: 25 }).isValid).toBe(true);
  });

  test('rejects invalid search price range where minPrice > maxPrice', () => {
    const res = validateSearchQuery({ minPrice: '100', maxPrice: '50' });
    expect(res.isValid).toBe(false);
  });

  test('rejects boolean/array coercion for price and seats and expands YYYY-MM-DD endDate', () => {
    expect(validateAddSeatsInput({ seats: true }).isValid).toBe(false);
    expect(validateAddSeatsInput({ seats: [10] }).isValid).toBe(false);
    expect(validateUpdateEventInput({ ticketPrice: true }).isValid).toBe(false);
    expect(validateUpdateEventInput({ availableSeats: [] }).isValid).toBe(false);

    const search = validateSearchQuery({ endDate: '2027-06-15' });
    expect(search.isValid).toBe(true);
    expect(search.value.endDate.toISOString()).toBe('2027-06-15T23:59:59.999Z');
  });
});
