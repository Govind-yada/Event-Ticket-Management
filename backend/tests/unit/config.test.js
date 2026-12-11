const { connectDatabase } = require('../../src/config/db');
const { getEnvConfig } = require('../../src/config/env');

describe('Database & Environment Configuration', () => {
  test('connectDatabase rejects when URI is missing', async () => {
    await expect(connectDatabase('')).rejects.toThrow('MongoDB connection URI is required.');
  });

  test('getEnvConfig returns test mongo URI when NODE_ENV is test', () => {
    const config = getEnvConfig();
    expect(config.nodeEnv).toBe('test');
    expect(config.mongoUri).toContain('event_booking_test');
  });
});
