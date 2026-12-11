const request = require('supertest');
const { getEnvConfig } = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/db');
const { createApp } = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');
const { seedAdmin } = require('../../src/utils/seedAdmin');

describe('Security Headers, Sanitization & Edge Cases', () => {
  let app;
  let userToken;
  let adminToken;

  beforeAll(async () => {
    const { mongoUri } = getEnvConfig();
    await connectDatabase(mongoUri);
    app = createApp();
  });

  beforeEach(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});

    await seedAdmin({
      name: 'Security Admin',
      email: 'admin@sec.test',
      password: 'AdminPassword123!',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@sec.test',
      password: 'AdminPassword123!',
    });
    adminToken = adminLogin.body.data.token;

    const userReg = await request(app).post('/api/auth/register').send({
      name: 'Sec User',
      email: 'user@sec.test',
      password: 'UserPassword123!',
    });
    userToken = userReg.body.data.token;
  });

  afterAll(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
    await disconnectDatabase();
  });

  test('includes Helmet security headers and auth rate limit headers', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'user@sec.test',
      password: 'UserPassword123!',
    });

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('SAMEORIGIN');
    expect(res.headers['ratelimit-limit']).toBeDefined();
  });

  test('blocks NoSQL operator injection attempts on login', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: { $ne: '' },
        password: { $ne: '' },
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('returns clean 400/404 errors for malformed IDs and unknown routes without stack traces', async () => {
    const invalidEvent = await request(app)
      .get('/api/events/not-a-valid-id')
      .set('Authorization', `Bearer ${userToken}`);
    expect(invalidEvent.status).toBe(400);
    expect(invalidEvent.body.stack).toBeUndefined();

    const invalidBook = await request(app)
      .post('/api/events/bad-id/book')
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    expect(invalidBook.status).toBe(400);

    const invalidCancel = await request(app)
      .post('/api/bookings/bad-id/cancel')
      .set('Authorization', `Bearer ${userToken}`);
    expect(invalidCancel.status).toBe(400);

    const unknownRoute = await request(app).get('/api/non-existent-endpoint');
    expect(unknownRoute.status).toBe(404);
    expect(unknownRoute.body.success).toBe(false);
  });

  test('prevents non-admin from viewing past events via includePast=true', async () => {
    await Event.create({
      eventCode: 'SEC-PAST',
      name: 'Old Event',
      venue: 'Old Venue',
      category: 'Music',
      dateTime: new Date(Date.now() - 60 * 60 * 1000),
      ticketPrice: 20,
      availableSeats: 10,
    });

    const userRes = await request(app)
      .get('/api/events?includePast=true')
      .set('Authorization', `Bearer ${userToken}`);
    expect(userRes.status).toBe(200);
    expect(userRes.body.data.events).toHaveLength(0);

    const adminRes = await request(app)
      .get('/api/events?includePast=true')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminRes.status).toBe(200);
    expect(adminRes.body.data.events).toHaveLength(1);
  });

  test('prevents deleting an event that has active confirmed bookings', async () => {
    const event = await Event.create({
      eventCode: 'SEC-DEL',
      name: 'Active Event',
      venue: 'Main Hall',
      category: 'Technology',
      dateTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      ticketPrice: 50,
      availableSeats: 10,
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    const delRes = await request(app)
      .delete(`/api/events/${event.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(delRes.status).toBe(409);
  });
});
