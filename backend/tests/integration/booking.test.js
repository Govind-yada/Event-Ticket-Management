const request = require('supertest');
const { getEnvConfig } = require('../../src/config/env');
const { connectDatabase, disconnectDatabase } = require('../../src/config/db');
const { createApp } = require('../../src/app');
const User = require('../../src/models/User');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');

describe('Ticket Booking Integration (POST /api/events/:id/book)', () => {
  let app;
  let userToken;
  let secondUserToken;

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

    const u1 = await request(app).post('/api/auth/register').send({
      name: 'User One',
      email: 'u1@booking.test',
      password: 'Password123!',
    });
    userToken = u1.body.data.token;

    const u2 = await request(app).post('/api/auth/register').send({
      name: 'User Two',
      email: 'u2@booking.test',
      password: 'Password123!',
    });
    secondUserToken = u2.body.data.token;
  });

  afterAll(async () => {
    await Booking.deleteMany({});
    await Event.deleteMany({});
    await User.deleteMany({});
    await disconnectDatabase();
  });

  test('books one ticket, calculates price server-side, and decrements seats', async () => {
    const event = await Event.create({
      eventCode: 'BK-01',
      name: 'Jazz Evening',
      venue: 'Club Note',
      category: 'Music',
      dateTime: futureDate(5),
      ticketPrice: 75.5,
      availableSeats: 10,
    });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1, ticketPrice: 1, totalPrice: 1 }); // spoofed prices must be ignored

    expect(res.status).toBe(201);
    expect(res.body.data.booking).toMatchObject({
      tickets: 1,
      ticketPrice: 75.5,
      totalPrice: 75.5,
      status: 'confirmed',
    });

    const updatedEvent = await Event.findById(event.id);
    expect(updatedEvent.availableSeats).toBe(9);
  });

  test('books multiple tickets and calculates exact total price', async () => {
    const event = await Event.create({
      eventCode: 'BK-02',
      name: 'Rock Concert',
      venue: 'Stadium',
      category: 'Music',
      dateTime: futureDate(6),
      ticketPrice: 49.99,
      availableSeats: 20,
    });

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body.data.booking.totalPrice).toBe(149.97);

    const updatedEvent = await Event.findById(event.id);
    expect(updatedEvent.availableSeats).toBe(17);
  });

  test('rejects invalid, zero, negative, and decimal ticket counts', async () => {
    const event = await Event.create({
      eventCode: 'BK-03',
      name: 'Comedy Show',
      venue: 'Theater',
      category: 'Comedy',
      dateTime: futureDate(4),
      ticketPrice: 30,
      availableSeats: 10,
    });

    for (const tickets of [0, -2, 1.5, 'two']) {
      const res = await request(app)
        .post(`/api/events/${event.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets });
      expect(res.status).toBe(400);
    }
  });

  test('rejects insufficient seats and sold-out events', async () => {
    const lowSeatsEvent = await Event.create({
      eventCode: 'BK-04',
      name: 'VIP Masterclass',
      venue: 'Studio A',
      category: 'Education',
      dateTime: futureDate(4),
      ticketPrice: 100,
      availableSeats: 2,
    });

    const tooManyRes = await request(app)
      .post(`/api/events/${lowSeatsEvent.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 3 });
    expect(tooManyRes.status).toBe(409);

    const soldOutEvent = await Event.create({
      eventCode: 'BK-05',
      name: 'Sold Out Show',
      venue: 'Arena',
      category: 'Music',
      dateTime: futureDate(4),
      ticketPrice: 80,
      availableSeats: 0,
    });

    const soldOutRes = await request(app)
      .post(`/api/events/${soldOutEvent.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });
    expect(soldOutRes.status).toBe(409);
    expect(soldOutRes.body.message).toMatch(/sold out/i);
  });

  test('rejects booking for past events', async () => {
    const pastEvent = await Event.create({
      eventCode: 'BK-PAST',
      name: 'Yesterday Meetup',
      venue: 'Cafe',
      category: 'Meetup',
      dateTime: new Date(Date.now() - 60 * 60 * 1000),
      ticketPrice: 15,
      availableSeats: 10,
    });

    const res = await request(app)
      .post(`/api/events/${pastEvent.id}/book`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ tickets: 1 });

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already started/i);
  });

  test('prevents overbooking during simultaneous concurrent booking attempts', async () => {
    const event = await Event.create({
      eventCode: 'BK-RACE',
      name: 'Limited Hackathon',
      venue: 'Innovation Hub',
      category: 'Technology',
      dateTime: futureDate(10),
      ticketPrice: 50,
      availableSeats: 5,
    });

    const tokens = [userToken, secondUserToken, userToken, secondUserToken, userToken];
    const responses = await Promise.all(
      tokens.map((token) =>
        request(app)
          .post(`/api/events/${event.id}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: 2 })
      )
    );

    const successes = responses.filter((r) => r.status === 201);
    const conflicts = responses.filter((r) => r.status === 409);

    expect(successes).toHaveLength(2); // 2 * 2 = 4 seats booked out of 5
    expect(conflicts).toHaveLength(3);

    const refreshedEvent = await Event.findById(event.id);
    expect(refreshedEvent.availableSeats).toBe(1);

    const savedBookings = await Booking.find({ eventId: event.id, status: 'confirmed' });
    const totalBookedTickets = savedBookings.reduce((sum, b) => sum + b.tickets, 0);
    expect(totalBookedTickets).toBe(4);
  });
});
