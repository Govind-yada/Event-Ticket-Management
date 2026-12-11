const request = require('supertest');
const bcrypt = require('bcrypt');
const { getEnvConfig } = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/db');
const { createApp } = require('../../src/app');
const User = require('../../src/models/User');

describe('Auth Registration Integration (POST /api/auth/register)', () => {
  let app;

  beforeAll(async () => {
    const { mongoUri } = getEnvConfig();
    await connectDatabase(mongoUri);
    app = createApp();
  });

  beforeEach(async () => {
    await User.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await disconnectDatabase();
  });

  test('registers a new user, hashes password with bcrypt, and forces role=user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'SecurePassword123!',
      role: 'admin', // Attempt privilege escalation must be ignored
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user).toMatchObject({
      name: 'Jane Doe',
      email: 'jane@example.com',
      role: 'user',
    });
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const savedUser = await User.findOne({ email: 'jane@example.com' }).select('+password');
    expect(savedUser).not.toBeNull();
    expect(savedUser.role).toBe('user');
    expect(savedUser.password).not.toBe('SecurePassword123!');
    const matches = await bcrypt.compare('SecurePassword123!', savedUser.password);
    expect(matches).toBe(true);
  });

  test('rejects duplicate email registration with 409 Conflict', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'SecurePassword123!',
    });

    const duplicateRes = await request(app).post('/api/auth/register').send({
      name: 'Jane Two',
      email: 'JANE@example.com',
      password: 'AnotherPassword123!',
    });

    expect(duplicateRes.status).toBe(409);
    expect(duplicateRes.body.success).toBe(false);
    expect(duplicateRes.body.message).toMatch(/already registered/i);
  });

  test('rejects invalid email with 400 Bad Request', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Jane Doe',
      email: 'invalid-email',
      password: 'SecurePassword123!',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
