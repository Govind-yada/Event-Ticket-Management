const request = require('supertest');
const { getEnvConfig } = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/db');
const { createApp } = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const { seedAdmin } = require('../../src/utils/seedAdmin');

describe('Event Management Integration (/api/events)', () => {
  let app;
  let adminToken;
  let userToken;

  const futureDate = (daysAhead) =>
    new Date(Date.now() + daysAhead * 24 * 60 * 60 * 1000).toISOString();

  beforeAll(async () => {
    const { mongoUri } = getEnvConfig();
    await connectDatabase(mongoUri);
    app = createApp();
  });

  beforeEach(async () => {
    await Event.deleteMany({});
    await User.deleteMany({});

    await seedAdmin({
      name: 'Event Admin',
      email: 'admin@events.test',
      password: 'AdminPassword123!',
    });

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@events.test',
      password: 'AdminPassword123!',
    });
    adminToken = adminLogin.body.data.token;

    const userReg = await request(app).post('/api/auth/register').send({
      name: 'Regular User',
      email: 'user@events.test',
      password: 'UserPassword123!',
    });
    userToken = userReg.body.data.token;
  });

  afterAll(async () => {
    await Event.deleteMany({});
    await User.deleteMany({});
    await disconnectDatabase();
  });

  test('Admin creates an event; non-admin is rejected with 403', async () => {
    const payload = {
      eventCode: 'CONF-2027',
      name: 'Cloud Native Summit',
      venue: 'Grand Arena',
      category: 'Technology',
      dateTime: futureDate(10),
      ticketPrice: 120,
      availableSeats: 150,
    };

    const userRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${userToken}`)
      .send(payload);
    expect(userRes.status).toBe(403);

    const adminRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);
    expect(adminRes.status).toBe(201);
    expect(adminRes.body.data.event).toMatchObject({
      eventCode: 'CONF-2027',
      name: 'Cloud Native Summit',
      venue: 'Grand Arena',
      category: 'Technology',
      ticketPrice: 120,
      availableSeats: 150,
    });
  });

  test('rejects duplicate event code with 409 Conflict', async () => {
    const payload = {
      eventCode: 'DUP-100',
      name: 'First Event',
      venue: 'Hall A',
      category: 'Music',
      dateTime: futureDate(5),
      ticketPrice: 50,
      availableSeats: 100,
    };

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(payload);

    const dupRes = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...payload, eventCode: 'dup-100', name: 'Second Event' });

    expect(dupRes.status).toBe(409);
  });

  test('rejects invalid event data with 400 Bad Request', async () => {
    const res = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: '',
        name: 'X',
        venue: '',
        category: '',
        dateTime: 'invalid-date',
        ticketPrice: -25,
        availableSeats: -10,
      });

    expect(res.status).toBe(400);
  });

  test('updates and deletes an event (admin only)', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'UPD-01',
        name: 'Original Name',
        venue: 'Old Venue',
        category: 'Workshop',
        dateTime: futureDate(8),
        ticketPrice: 40,
        availableSeats: 60,
      });

    const eventId = created.body.data.event.id;

    const updateRes = await request(app)
      .put(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Updated Name', ticketPrice: 55 });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.event.name).toBe('Updated Name');
    expect(updateRes.body.data.event.ticketPrice).toBe(55);

    const deleteForbidden = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(deleteForbidden.status).toBe(403);

    const deleteRes = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(deleteRes.status).toBe(200);
  });

  test('lists upcoming events with pagination and excludes past events', async () => {
    await Event.create([
      {
        eventCode: 'PAST-01',
        name: 'Past Gala',
        venue: 'Old Hall',
        category: 'Music',
        dateTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        ticketPrice: 30,
        availableSeats: 20,
      },
      {
        eventCode: 'FUT-01',
        name: 'Future Jazz',
        venue: 'Blue Note',
        category: 'Music',
        dateTime: futureDate(2),
        ticketPrice: 45,
        availableSeats: 80,
      },
      {
        eventCode: 'FUT-02',
        name: 'Future AI Conf',
        venue: 'Tech Park',
        category: 'Technology',
        dateTime: futureDate(4),
        ticketPrice: 150,
        availableSeats: 200,
      },
    ]);

    const res = await request(app)
      .get('/api/events?page=1&limit=1')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data.events).toHaveLength(1);
    expect(res.body.data.events[0].eventCode).toBe('FUT-01');
    expect(res.body.data.pagination).toMatchObject({
      total: 2,
      page: 1,
      limit: 1,
      totalPages: 2,
    });
  });

  test('searches by name, venue, category and filters by date and price range', async () => {
    await Event.create([
      {
        eventCode: 'SRCH-01',
        name: 'Symphony Night',
        venue: 'Royal Opera House',
        category: 'Music',
        dateTime: futureDate(5),
        ticketPrice: 80,
        availableSeats: 100,
      },
      {
        eventCode: 'SRCH-02',
        name: 'React Conf',
        venue: 'Silicon Arena',
        category: 'Technology',
        dateTime: futureDate(15),
        ticketPrice: 220,
        availableSeats: 100,
      },
      {
        eventCode: 'SRCH-03',
        name: 'Indie Acoustic',
        venue: 'Royal Lounge',
        category: 'Music',
        dateTime: futureDate(25),
        ticketPrice: 35,
        availableSeats: 50,
      },
    ]);

    const byVenue = await request(app)
      .get('/api/events/search?venue=Opera')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byVenue.status).toBe(200);
    expect(byVenue.body.data.events.map((e) => e.eventCode)).toEqual(['SRCH-01']);

    const byCategoryAndPrice = await request(app)
      .get('/api/events/search?category=Music&minPrice=50&maxPrice=100')
      .set('Authorization', `Bearer ${userToken}`);
    expect(byCategoryAndPrice.status).toBe(200);
    expect(byCategoryAndPrice.body.data.events.map((e) => e.eventCode)).toEqual(['SRCH-01']);

    const byDateRange = await request(app)
      .get(`/api/events/search?startDate=${futureDate(10)}&endDate=${futureDate(20)}`)
      .set('Authorization', `Bearer ${userToken}`);
    expect(byDateRange.status).toBe(200);
    expect(byDateRange.body.data.events.map((e) => e.eventCode)).toEqual(['SRCH-02']);
  });

  test('admin can add seats to an event', async () => {
    const created = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        eventCode: 'SEAT-01',
        name: 'Workshop',
        venue: 'Room 101',
        category: 'Education',
        dateTime: futureDate(6),
        ticketPrice: 25,
        availableSeats: 10,
      });

    const eventId = created.body.data.event.id;
    const addRes = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ seats: 15 });

    expect(addRes.status).toBe(200);
    expect(addRes.body.data.event.availableSeats).toBe(25);
  });
});
