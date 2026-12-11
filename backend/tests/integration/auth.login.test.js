const request = require('supertest');
const jwt = require('jsonwebtoken');
const { getEnvConfig } = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/db');
const { createApp } = require('../../src/app');
const User = require('../../src/models/User');
const { seedAdmin } = require('../../src/utils/seedAdmin');

describe('Auth Login, JWT & RBAC Integration', () => {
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

  test('logs in successfully with valid credentials and returns JWT', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'Password123!',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'Password123!',
    });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.token).toBeTruthy();
    expect(loginRes.body.data.user).toMatchObject({
      name: 'Bob Smith',
      email: 'bob@example.com',
      role: 'user',
    });
  });

  test('rejects login with incorrect password (401)', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'Password123!',
    });

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'bob@example.com',
      password: 'WrongPassword!',
    });

    expect(loginRes.status).toBe(401);
    expect(loginRes.body.success).toBe(false);
  });

  test('GET /api/auth/me returns 401 when JWT is missing or invalid', async () => {
    const missingRes = await request(app).get('/api/auth/me');
    expect(missingRes.status).toBe(401);

    const expiredToken = jwt.sign(
      { userId: '507f1f77bcf86cd799439011', role: 'user' },
      getEnvConfig().jwtSecret,
      { expiresIn: '-1s' }
    );
    const expiredRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expiredToken}`);
    expect(expiredRes.status).toBe(401);
  });

  test('GET /api/auth/me returns authenticated user profile', async () => {
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Bob Smith',
      email: 'bob@example.com',
      password: 'Password123!',
    });

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${regRes.body.data.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.data.user).toMatchObject({
      name: 'Bob Smith',
      email: 'bob@example.com',
      role: 'user',
    });
  });

  test('seedAdmin creates an admin account idempotently and allows admin login', async () => {
    const admin1 = await seedAdmin({
      name: 'Platform Admin',
      email: 'admin.test@eventhub.local',
      password: 'AdminSecret123!',
    });
    const admin2 = await seedAdmin({
      name: 'Platform Admin',
      email: 'admin.test@eventhub.local',
      password: 'AdminSecret123!',
    });

    expect(admin1.role).toBe('admin');
    expect(admin2.id).toBe(admin1.id);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'admin.test@eventhub.local',
      password: 'AdminSecret123!',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.data.user.role).toBe('admin');
  });
});
