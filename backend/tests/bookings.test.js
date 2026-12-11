const request = require('supertest');

const app = require('../app');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const {
  clearDatabase,
  connectTestDatabase,
  createUserWithToken,
  disconnectTestDatabase,
} = require('./helpers');

process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

const DAY_MS = 24 * 60 * 60 * 1000;

function eventPayload(overrides = {}) {
  return {
    eventCode: `BOOK-${Math.random().toString(36).slice(2, 10)}`,
    name: 'Bookable Concert',
    venue: 'Band Arena',
    category: 'concert',
    dateTime: new Date(Date.now() + DAY_MS).toISOString(),
    ticketPrice: 25,
    seatsAvailable: 5,
    ...overrides,
  };
}

async function insertEvent(overrides = {}) {
  return Event.create(eventPayload(overrides));
}

function book(authorization, eventId, body) {
  return request(app)
    .post(`/api/events/${eventId}/book`)
    .set('Authorization', authorization)
    .send(body);
}

beforeAll(async () => {
  await connectTestDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
});

describe('POST /api/events/:id/book', () => {
  test('books tickets, decreases seats, and stores a complete confirmed booking record', async () => {
    const { user, authorization } = await createUserWithToken();
    const event = await insertEvent({ ticketPrice: 32.5, seatsAvailable: 5 });

    const response = await book(authorization, event.id, { tickets: 2 }).expect(201);

    expect(response.body).toMatchObject({
      id: expect.any(String),
      user: user.id,
      event: event.id,
      tickets: 2,
      totalPrice: 65,
      bookedAt: expect.any(String),
      status: 'confirmed',
    });
    expect(Number.isNaN(new Date(response.body.bookedAt).getTime())).toBe(false);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(3);

    const storedBooking = await Booking.findById(response.body.id);
    expect(storedBooking.user.toString()).toBe(user.id);
    expect(storedBooking.event.toString()).toBe(event.id);
    expect(storedBooking.tickets).toBe(2);
    expect(storedBooking.totalPrice).toBe(65);
    expect(storedBooking.bookedAt).toEqual(expect.any(Date));
    expect(storedBooking.status).toBe('confirmed');
  });

  test('requires authentication', async () => {
    const event = await insertEvent();
    await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 }).expect(401);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(event.seatsAvailable);
  });

  test.each([
    ['zero', 0],
    ['negative', -1],
    ['fractional', 1.5],
    ['string', '2'],
    ['boolean', true],
    ['null', null],
  ])('rejects %s ticket counts without changing seats or creating bookings', async (_label, tickets) => {
    const { authorization } = await createUserWithToken();
    const event = await insertEvent({ seatsAvailable: 5 });

    const response = await book(authorization, event.id, { tickets }).expect(400);

    expect(response.body.error).toMatch(/tickets.*whole number.*at least 1/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('rejects a missing ticket count without changing seats', async () => {
    const { authorization } = await createUserWithToken();
    const event = await insertEvent({ seatsAvailable: 5 });

    const response = await book(authorization, event.id, {}).expect(400);

    expect(response.body.error).toMatch(/tickets.*whole number.*at least 1/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('rejects a request for more tickets than seats available without changing seats', async () => {
    const { authorization } = await createUserWithToken();
    const event = await insertEvent({ seatsAvailable: 3 });

    const response = await book(authorization, event.id, { tickets: 4 }).expect(400);

    expect(response.body.error).toMatch(/must not exceed.*seats available|exceeds.*seats available/i);
    expect(response.body.error).toContain('3');
    expect((await Event.findById(event.id)).seatsAvailable).toBe(3);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('rejects booking when sold out without changing seats', async () => {
    const { authorization } = await createUserWithToken();
    const event = await insertEvent({ seatsAvailable: 0 });

    const response = await book(authorization, event.id, { tickets: 1 }).expect(400);

    expect(response.body.error).toMatch(/exceed.*seats available|sold out/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(0);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('rejects booking an event whose date and time have already passed without changing seats', async () => {
    const { authorization } = await createUserWithToken();
    const event = await insertEvent({ seatsAvailable: 5, dateTime: new Date(Date.now() - 1000).toISOString() });

    const response = await book(authorization, event.id, { tickets: 1 }).expect(400);

    expect(response.body.error).toMatch(/already.*(started|passed)|past event|has passed/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('returns 404 for a missing event and 400 for an invalid event ID', async () => {
    const { authorization } = await createUserWithToken();
    await book(authorization, '507f1f77bcf86cd799439011', { tickets: 1 }).expect(404);
    await book(authorization, 'not-an-id', { tickets: 1 }).expect(400);
  });

  test('total price uses ticket price at booking time and is not changed by later event price updates', async () => {
    const { authorization } = await createUserWithToken();
    const event = await insertEvent({ ticketPrice: 20, seatsAvailable: 5 });

    const response = await book(authorization, event.id, { tickets: 3 }).expect(201);
    expect(response.body.totalPrice).toBe(60);

    event.ticketPrice = 100;
    await event.save();

    const storedBooking = await Booking.findById(response.body.id);
    expect(storedBooking.totalPrice).toBe(60);
  });

  test('concurrent requests cannot oversell the final seat', async () => {
    const first = await createUserWithToken({ email: 'first@example.com' });
    const second = await createUserWithToken({ email: 'second@example.com' });
    const event = await insertEvent({ seatsAvailable: 1 });

    const responses = await Promise.all([
      book(first.authorization, event.id, { tickets: 1 }),
      book(second.authorization, event.id, { tickets: 1 }),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 400]);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(0);
    expect(await Booking.countDocuments({ status: 'confirmed' })).toBe(1);
  });
});

describe('GET /api/bookings/me', () => {
  test('requires authentication', async () => {
    await request(app).get('/api/bookings/me').expect(401);
  });

  test('lists only the logged-in user bookings with event details and complete records', async () => {
    const { user, authorization } = await createUserWithToken();
    const other = await createUserWithToken({ email: 'other@example.com' });
    const event = await insertEvent({ name: 'My Event', ticketPrice: 15 });
    const secondEvent = await insertEvent({ name: 'Cancelled Event', ticketPrice: 40 });

    const firstBooking = await Booking.create({
      user: user.id,
      event: event.id,
      tickets: 1,
      totalPrice: 15,
      bookedAt: new Date(Date.now() - 1000),
      status: 'confirmed',
    });
    const cancelledBooking = await Booking.create({
      user: user.id,
      event: secondEvent.id,
      tickets: 2,
      totalPrice: 80,
      bookedAt: new Date(),
      status: 'cancelled',
    });
    await Booking.create({ user: other.user.id, event: event.id, tickets: 1, totalPrice: 15, bookedAt: new Date(), status: 'confirmed' });

    const response = await request(app).get('/api/bookings/me').set('Authorization', authorization).expect(200);

    expect(response.body).toHaveLength(2);
    expect(response.body[0].id).toBe(cancelledBooking.id);
    expect(response.body[1].id).toBe(firstBooking.id);
    expect(response.body[1].event).toMatchObject({ id: event.id, name: 'My Event', ticketPrice: 15 });
    expect(response.body[1]).toMatchObject({ tickets: 1, totalPrice: 15, status: 'confirmed', user: user.id });
    expect(response.body.map((booking) => booking.user)).not.toContain(other.user.id);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  async function createConfirmedBooking({ user, event, tickets = 2 } = {}) {
    return Booking.create({
      user: user.id,
      event: event.id,
      tickets,
      totalPrice: event.ticketPrice * tickets,
      bookedAt: new Date(),
      status: 'confirmed',
    });
  }

  test('lets only the booking owner cancel a confirmed booking before event start and returns tickets', async () => {
    const { user, authorization } = await createUserWithToken();
    const other = await createUserWithToken({ email: 'other@example.com' });
    const event = await insertEvent({ seatsAvailable: 5 });
    const booking = await createConfirmedBooking({ user, event, tickets: 2 });
    await Event.findByIdAndUpdate(event.id, { $inc: { seatsAvailable: -2 } });

    await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', other.authorization).expect(403);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(3);
    expect((await Booking.findById(booking.id)).status).toBe('confirmed');

    const response = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', authorization).expect(200);
    expect(response.body.status).toBe('cancelled');
    expect(response.body.tickets).toBe(2);
    expect(response.body.totalPrice).toBe(booking.totalPrice);

    const cancelledBooking = await Booking.findById(booking.id);
    expect(cancelledBooking.status).toBe('cancelled');
    expect(cancelledBooking.tickets).toBe(2);
    expect(cancelledBooking.totalPrice).toBe(booking.totalPrice);
    expect(cancelledBooking.bookedAt.toISOString()).toBe(booking.bookedAt.toISOString());
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
  });

  test('requires authentication', async () => {
    await request(app).post('/api/bookings/507f1f77bcf86cd799439011/cancel').expect(401);
  });

  test('rejects cancellation by anyone except the booking owner', async () => {
    const { user } = await createUserWithToken();
    const other = await createUserWithToken({ email: 'other@example.com' });
    const event = await insertEvent();
    const booking = await createConfirmedBooking({ user, event, tickets: 1 });

    const response = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', other.authorization).expect(403);
    expect(response.body.error).toMatch(/only.*(owner|booking)|not allowed/i);
    expect((await Booking.findById(booking.id)).status).toBe('confirmed');
  });

  test('a booking cannot be cancelled twice and tickets are returned only once', async () => {
    const { user, authorization } = await createUserWithToken();
    const event = await insertEvent({ seatsAvailable: 5 });
    const booking = await createConfirmedBooking({ user, event, tickets: 2 });
    await Event.findByIdAndUpdate(event.id, { seatsAvailable: 3 });

    await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', authorization).expect(200);
    const response = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', authorization).expect(400);

    expect(response.body.error).toMatch(/already.*cancelled/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(5);
    expect((await Booking.findById(booking.id)).status).toBe('cancelled');
  });

  test('rejects cancellation after event starts without returning seats', async () => {
    const { user, authorization } = await createUserWithToken();
    const event = await insertEvent({ seatsAvailable: 3, dateTime: new Date(Date.now() + DAY_MS).toISOString() });
    const booking = await createConfirmedBooking({ user, event, tickets: 2 });

    await Event.findByIdAndUpdate(event.id, { dateTime: new Date(Date.now() - 1000) });

    const response = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', authorization).expect(400);
    expect(response.body.error).toMatch(/before.*event.*starts|after.*event.*started|event.*already.*started/i);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(3);
    expect((await Booking.findById(booking.id)).status).toBe('confirmed');
  });

  test('returns 404 for missing booking and 400 for invalid booking ID', async () => {
    const { authorization } = await createUserWithToken();
    await request(app).post('/api/bookings/507f1f77bcf86cd799439011/cancel').set('Authorization', authorization).expect(404);
    await request(app).post('/api/bookings/not-an-id/cancel').set('Authorization', authorization).expect(400);
  });
});
