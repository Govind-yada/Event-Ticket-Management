const request = require('supertest');
const { getEnvConfig } = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/db');
const { createApp } = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');
const { seedAdmin } = require('../../src/utils/seedAdmin');

describe('Booking Cancellation & History Integration (/api/bookings)', () => {
  let app;
  let ownerToken;
  let otherUserToken;
  let adminToken;

  const futureDate = (days = 7) =>
    new Date(Date.now() + days * 24 * 60 * 60 * 1000);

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
      name: 'Booking Admin',
      email: 'admin@cancel.test',
      password: 'AdminPassword123!',
    });
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@cancel.test',
      password: 'AdminPassword123!',
    });
    adminToken = adminLogin.body.data.token;

    const u1 = await request(app).post('/api/auth/register').send({
      name: 'Owner User',
      email: 'owner@cancel.test',
      password: 'Password123!',
    });
    ownerToken = u1.body.data.token;

    const u2 = await request(app).post('/api/auth/register').send({
      name: 'Other User',
      email: 'other@cancel.test',
      password: 'Password123!',
    });
    otherUserToken = u2.body.data.token;
  });

  afterAll(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
    await disconnectDatabase();
  });

  test('users only see their own bookings via GET /api/bookings/me', async () => {
    const event = await Event.create({
      eventCode: 'MY-01',
      name: 'Acoustic Live',
      venue: 'Hall B',
      category: 'Music',
      dateTime: futureDate(5),
      ticketPrice: 40,
      availableSeats: 20,
    });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 2 });

    await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${otherUserToken}`)
      .send({ tickets: 1 });

    const ownerBookings = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(ownerBookings.status).toBe(200);
    expect(ownerBookings.body.data.bookings).toHaveLength(1);
    expect(ownerBookings.body.data.bookings[0].tickets).toBe(2);

    // Non-admin cannot access all bookings overview
    const userAllRes = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(userAllRes.status).toBe(403);

    const adminAllRes = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminAllRes.status).toBe(200);
    expect(adminAllRes.body.data.bookings).toHaveLength(2);
  });

  test('cancels booking, updates status without deleting record, and restores seats', async () => {
    const event = await Event.create({
      eventCode: 'CN-01',
      name: 'Design Meetup',
      venue: 'Loft 9',
      category: 'Design',
      dateTime: futureDate(5),
      ticketPrice: 60,
      availableSeats: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 4 });

    const bookingId = bookRes.body.data.booking.id;

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.booking.status).toBe('cancelled');
    expect(cancelRes.body.data.booking.cancelledAt).toBeTruthy();

    const persistedBooking = await Booking.findById(bookingId);
    expect(persistedBooking).not.toBeNull();
    expect(persistedBooking.status).toBe('cancelled');

    const refreshedEvent = await Event.findById(event.id);
    expect(refreshedEvent.availableSeats).toBe(10);
  });

  test('rejects unauthorized cancellation by another user with 403', async () => {
    const event = await Event.create({
      eventCode: 'CN-02',
      name: 'Startup Pitch',
      venue: 'Hub',
      category: 'Business',
      dateTime: futureDate(5),
      ticketPrice: 25,
      availableSeats: 15,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 2 });

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.data.booking.id}/cancel`)
      .set('Authorization', `Bearer ${otherUserToken}`);

    expect(cancelRes.status).toBe(403);
    const refreshedEvent = await Event.findById(event.id);
    expect(refreshedEvent.availableSeats).toBe(13);
  });

  test('rejects cancellation after the event has started', async () => {
    const event = await Event.create({
      eventCode: 'CN-PAST',
      name: 'Started Event',
      venue: 'Arena',
      category: 'Sports',
      dateTime: futureDate(1),
      ticketPrice: 50,
      availableSeats: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 2 });

    // Simulate time passing so event has started
    await Event.findByIdAndUpdate(event.id, {
      dateTime: new Date(Date.now() - 60 * 1000),
    });

    const cancelRes = await request(app)
      .post(`/api/bookings/${bookRes.body.data.booking.id}/cancel`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(cancelRes.status).toBe(400);
    expect(cancelRes.body.message).toMatch(/already started/i);
  });

  test('prevents duplicate cancellation and double seat restoration under concurrent requests', async () => {
    const event = await Event.create({
      eventCode: 'CN-RACE',
      name: 'Concurrent Cancel Show',
      venue: 'Theater',
      category: 'Theater',
      dateTime: futureDate(8),
      ticketPrice: 70,
      availableSeats: 10,
    });

    const bookRes = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ tickets: 3 });

    const bookingId = bookRes.body.data.booking.id;

    // Concurrent cancel attempts
    const responses = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${ownerToken}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${ownerToken}`),
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${ownerToken}`),
    ]);

    const successes = responses.filter((r) => r.status === 200);
    const conflicts = responses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(1);
    expect(conflicts).toHaveLength(2);

    const refreshedEvent = await Event.findById(event.id);
    expect(refreshedEvent.availableSeats).toBe(10); // Restored exactly once, not 16
  });
});
