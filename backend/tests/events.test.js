const request = require('supertest');

const app = require('../app');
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

function validEvent(overrides = {}) {
  return {
    eventCode: 'BAND-2026-001',
    name: 'Acoustic Night',
    venue: 'City Hall',
    category: 'concert',
    dateTime: new Date(Date.now() + DAY_MS).toISOString(),
    ticketPrice: 49.99,
    seatsAvailable: 120,
    ...overrides,
  };
}

async function insertEvent(overrides = {}) {
  return Event.create(validEvent(overrides));
}

async function adminAuthorization() {
  const { authorization } = await createUserWithToken({
    role: 'admin',
    email: `admin-${Date.now()}-${Math.random()}@example.com`,
  });
  return authorization;
}

async function regularAuthorization() {
  const { authorization } = await createUserWithToken({ email: `user-${Math.random()}@example.com` });
  return authorization;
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

describe('event authorization', () => {
  test('all event routes require authentication', async () => {
    await request(app).get('/api/events').expect(401);
    await request(app).get('/api/events/search').expect(401);
    await request(app).post('/api/events').send(validEvent()).expect(401);
    await request(app).put('/api/events/507f1f77bcf86cd799439011').send({ name: 'Nope' }).expect(401);
    await request(app).delete('/api/events/507f1f77bcf86cd799439011').expect(401);
    await request(app).post('/api/events/507f1f77bcf86cd799439011/add-seats').send({ seats: 1 }).expect(401);
  });

  test('regular users can view events but cannot mutate them', async () => {
    const authorization = await regularAuthorization();
    const event = await insertEvent();

    await request(app).get('/api/events').set('Authorization', authorization).expect(200);
    await request(app).post('/api/events').set('Authorization', authorization).send(validEvent({ eventCode: 'OTHER' })).expect(403);
    await request(app).put(`/api/events/${event.id}`).set('Authorization', authorization).send({ name: 'Changed' }).expect(403);
    await request(app).delete(`/api/events/${event.id}`).set('Authorization', authorization).expect(403);
    await request(app).post(`/api/events/${event.id}/add-seats`).set('Authorization', authorization).send({ seats: 5 }).expect(403);

    expect((await Event.findById(event.id)).name).toBe(event.name);
  });
});

describe('POST /api/events', () => {
  test('creates an event for an admin with a unique ID and event code', async () => {
    const authorization = await adminAuthorization();
    const payload = validEvent({ eventCode: ' CONCERT-001 ', seatsAvailable: 0, ticketPrice: 0 });

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', authorization)
      .send(payload)
      .expect(201);

    expect(response.body).toMatchObject({
      id: expect.any(String),
      eventCode: 'CONCERT-001',
      name: payload.name,
      venue: payload.venue,
      category: payload.category,
      ticketPrice: 0,
      seatsAvailable: 0,
    });
    expect(response.body.dateTime).toBe(new Date(payload.dateTime).toISOString());
    expect(await Event.findById(response.body.id)).not.toBeNull();
  });

  test.each(['eventCode', 'name', 'venue', 'category', 'dateTime', 'ticketPrice', 'seatsAvailable'])(
    'rejects a missing %s field',
    async (field) => {
      const authorization = await adminAuthorization();
      const payload = validEvent();
      delete payload[field];

      const response = await request(app)
        .post('/api/events')
        .set('Authorization', authorization)
        .send(payload)
        .expect(400);

      expect(response.body.error).toEqual(expect.any(String));
      expect(await Event.countDocuments()).toBe(0);
    },
  );

  test.each([
    ['blank eventCode', { eventCode: '   ' }],
    ['blank name', { name: '   ' }],
    ['blank venue', { venue: '   ' }],
    ['blank category', { category: '   ' }],
    ['invalid dateTime', { dateTime: 'not-a-date' }],
    ['negative ticketPrice', { ticketPrice: -1 }],
    ['non-number ticketPrice', { ticketPrice: '49.99' }],
    ['negative seatsAvailable', { seatsAvailable: -1 }],
    ['fractional seatsAvailable', { seatsAvailable: 1.5 }],
    ['non-number seatsAvailable', { seatsAvailable: '120' }],
  ])('rejects %s', async (_label, overrides) => {
    const authorization = await adminAuthorization();
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', authorization)
      .send(validEvent(overrides))
      .expect(400);

    expect(response.body.error).toEqual(expect.any(String));
    expect(await Event.countDocuments()).toBe(0);
  });

  test('rejects duplicate event codes with a clear error and does not alter the existing event', async () => {
    const authorization = await adminAuthorization();
    const existing = await insertEvent({ eventCode: 'SHARED-CODE', name: 'Original' });
    const originalSeats = existing.seatsAvailable;

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', authorization)
      .send(validEvent({ eventCode: 'SHARED-CODE', name: 'Duplicate' }))
      .expect(409);

    expect(response.body.error).toMatch(/event code.*SHARED-CODE.*already exists|SHARED-CODE.*already exists/i);
    expect(await Event.countDocuments()).toBe(1);
    expect((await Event.findById(existing.id)).name).toBe('Original');
    expect((await Event.findById(existing.id)).seatsAvailable).toBe(originalSeats);
  });
});

describe('GET /api/events', () => {
  test('returns only upcoming events, sorted by event date and time', async () => {
    const authorization = await regularAuthorization();
    const soon = await insertEvent({ eventCode: 'SOON', name: 'Soon', dateTime: new Date(Date.now() + 3600000).toISOString() });
    const later = await insertEvent({ eventCode: 'LATER', name: 'Later', dateTime: new Date(Date.now() + DAY_MS).toISOString() });
    await insertEvent({ eventCode: 'PAST', name: 'Past', dateTime: new Date(Date.now() - DAY_MS).toISOString() });

    const response = await request(app).get('/api/events').set('Authorization', authorization).expect(200);

    expect(response.body.map((event) => event.eventCode)).toEqual([soon.eventCode, later.eventCode]);
  });
});

describe('GET /api/events/search', () => {
  let authorization;

  beforeEach(async () => {
    authorization = await regularAuthorization();
    await insertEvent({
      eventCode: 'ACOUSTIC',
      name: 'Acoustic Night',
      venue: 'City Hall',
      category: 'concert',
      dateTime: new Date(Date.now() + DAY_MS).toISOString(),
      ticketPrice: 50,
    });
    await insertEvent({
      eventCode: 'TECH',
      name: 'Tech Summit',
      venue: 'Convention Center',
      category: 'conference',
      dateTime: new Date(Date.now() + 2 * DAY_MS).toISOString(),
      ticketPrice: 200,
    });
    await insertEvent({
      eventCode: 'SPORTS',
      name: 'Summer Cup',
      venue: 'City Hall',
      category: 'sports',
      dateTime: new Date(Date.now() + 3 * DAY_MS).toISOString(),
      ticketPrice: 30,
    });
    await insertEvent({
      eventCode: 'THEATRE',
      name: 'Acoustic Drama',
      venue: 'Old Theatre',
      category: 'theatre',
      dateTime: new Date(Date.now() + 4 * DAY_MS).toISOString(),
      ticketPrice: 75,
    });
    await insertEvent({
      eventCode: 'PAST',
      name: 'Acoustic Past',
      venue: 'City Hall',
      category: 'concert',
      dateTime: new Date(Date.now() - DAY_MS).toISOString(),
      ticketPrice: 10,
    });
  });

  async function search(query) {
    return request(app)
      .get('/api/events/search')
      .set('Authorization', authorization)
      .query(query)
      .expect(200);
  }

  test('searches name, venue, and category case-insensitively', async () => {
    expect((await search({ name: 'acoustic' })).body.map((event) => event.eventCode)).toEqual(['ACOUSTIC', 'THEATRE']);
    expect((await search({ venue: 'city hall' })).body.map((event) => event.eventCode)).toEqual(['ACOUSTIC', 'SPORTS']);
    expect((await search({ category: 'CONFERENCE' })).body.map((event) => event.eventCode)).toEqual(['TECH']);
  });

  test('filters by inclusive date range', async () => {
    const dateFrom = new Date(Date.now() + 1.5 * DAY_MS).toISOString();
    const dateTo = new Date(Date.now() + 2.5 * DAY_MS).toISOString();
    const response = await search({ dateFrom, dateTo });
    expect(response.body.map((event) => event.eventCode)).toEqual(['TECH']);
  });

  test('filters by inclusive price range', async () => {
    const response = await search({ priceMin: 50, priceMax: 100 });
    expect(response.body.map((event) => event.eventCode)).toEqual(['ACOUSTIC', 'THEATRE']);
  });

  test('combines filters', async () => {
    const response = await search({ name: 'acoustic', venue: 'city', category: 'concert', priceMin: 45, priceMax: 55 });
    expect(response.body.map((event) => event.eventCode)).toEqual(['ACOUSTIC']);
  });

  test.each([
    ['negative priceMin', { priceMin: -1 }],
    ['negative priceMax', { priceMax: -1 }],
    ['non-number priceMin', { priceMin: 'abc' }],
    ['priceMin above priceMax', { priceMin: 100, priceMax: 50 }],
    ['invalid dateFrom', { dateFrom: 'nope' }],
    ['invalid dateTo', { dateTo: 'nope' }],
    ['dateFrom after dateTo', { dateFrom: new Date(Date.now() + 2 * DAY_MS).toISOString(), dateTo: new Date(Date.now() + DAY_MS).toISOString() }],
  ])('rejects %s', async (_label, query) => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', authorization)
      .query(query)
      .expect(400);
    expect(response.body.error).toEqual(expect.any(String));
  });
});

describe('PUT /api/events/:id', () => {
  test('updates event details and permits an event to retain its own event code', async () => {
    const authorization = await adminAuthorization();
    const event = await insertEvent({ eventCode: 'ORIGINAL', seatsAvailable: 10 });
    const newDateTime = new Date(Date.now() + 5 * DAY_MS).toISOString();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', authorization)
      .send({
        eventCode: 'ORIGINAL',
        name: 'Updated Name',
        venue: 'New Venue',
        category: 'theatre',
        dateTime: newDateTime,
        ticketPrice: 65.5,
        seatsAvailable: 80,
      })
      .expect(200);

    expect(response.body).toMatchObject({
      id: event.id,
      eventCode: 'ORIGINAL',
      name: 'Updated Name',
      venue: 'New Venue',
      category: 'theatre',
      ticketPrice: 65.5,
      seatsAvailable: 80,
      dateTime: newDateTime,
    });
  });

  test('supports partial updates without overwriting omitted fields', async () => {
    const authorization = await adminAuthorization();
    const event = await insertEvent({ name: 'Before', venue: 'Venue', seatsAvailable: 10 });

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', authorization)
      .send({ name: 'After' })
      .expect(200);

    expect(response.body).toMatchObject({ name: 'After', venue: 'Venue', seatsAvailable: 10, eventCode: event.eventCode });
  });

  test('rejects changing eventCode to another event code without modifying anything', async () => {
    const authorization = await adminAuthorization();
    const first = await insertEvent({ eventCode: 'FIRST', name: 'First' });
    const second = await insertEvent({ eventCode: 'SECOND', name: 'Second' });

    const response = await request(app)
      .put(`/api/events/${second.id}`)
      .set('Authorization', authorization)
      .send({ eventCode: 'FIRST', name: 'Changed' })
      .expect(409);

    expect(response.body.error).toMatch(/event code.*FIRST.*already exists|FIRST.*already exists/i);
    expect((await Event.findById(second.id)).eventCode).toBe('SECOND');
    expect((await Event.findById(second.id)).name).toBe('Second');
    expect((await Event.findById(first.id)).eventCode).toBe('FIRST');
  });

  test.each([
    ['blank eventCode', { eventCode: ' ' }],
    ['blank name', { name: ' ' }],
    ['blank venue', { venue: ' ' }],
    ['blank category', { category: ' ' }],
    ['invalid dateTime', { dateTime: 'not-a-date' }],
    ['negative ticketPrice', { ticketPrice: -5 }],
    ['non-integer seatsAvailable', { seatsAvailable: 1.5 }],
    ['negative seatsAvailable', { seatsAvailable: -1 }],
  ])('rejects %s without changing the stored event', async (_label, update) => {
    const authorization = await adminAuthorization();
    const event = await insertEvent({ name: 'Original', eventCode: 'UNCHANGED' });
    const before = (await Event.findById(event.id)).toObject();

    const response = await request(app)
      .put(`/api/events/${event.id}`)
      .set('Authorization', authorization)
      .send(update)
      .expect(400);

    expect(response.body.error).toEqual(expect.any(String));
    const after = (await Event.findById(event.id)).toObject();
    expect(after.name).toBe(before.name);
    expect(after.eventCode).toBe(before.eventCode);
    expect(after.seatsAvailable).toBe(before.seatsAvailable);
    expect(after.ticketPrice).toBe(before.ticketPrice);
  });

  test('returns 404 for a missing event and 400 for an invalid ID', async () => {
    const authorization = await adminAuthorization();
    await request(app).put('/api/events/507f1f77bcf86cd799439011').set('Authorization', authorization).send({ name: 'X' }).expect(404);
    await request(app).put('/api/events/not-an-id').set('Authorization', authorization).send({ name: 'X' }).expect(400);
  });
});

describe('DELETE /api/events/:id', () => {
  test('deletes an event for an admin', async () => {
    const authorization = await adminAuthorization();
    const event = await insertEvent();

    await request(app).delete(`/api/events/${event.id}`).set('Authorization', authorization).expect(200);
    expect(await Event.findById(event.id)).toBeNull();
  });

  test('returns 404 for a missing event and 400 for an invalid ID', async () => {
    const authorization = await adminAuthorization();
    await request(app).delete('/api/events/507f1f77bcf86cd799439011').set('Authorization', authorization).expect(404);
    await request(app).delete('/api/events/not-an-id').set('Authorization', authorization).expect(400);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  test('adds seats for an admin', async () => {
    const authorization = await adminAuthorization();
    const event = await insertEvent({ seatsAvailable: 10 });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', authorization)
      .send({ seats: 50 })
      .expect(200);

    expect(response.body.seatsAvailable).toBe(60);
    expect((await Event.findById(event.id)).seatsAvailable).toBe(60);
  });

  test.each([
    ['zero', { seats: 0 }],
    ['negative', { seats: -1 }],
    ['fractional', { seats: 1.5 }],
    ['string', { seats: '50' }],
    ['missing', {}],
    ['null', { seats: null }],
  ])('rejects %s seat counts without changing seats', async (_label, body) => {
    const authorization = await adminAuthorization();
    const event = await insertEvent({ seatsAvailable: 10 });

    const response = await request(app)
      .post(`/api/events/${event.id}/add-seats`)
      .set('Authorization', authorization)
      .send(body)
      .expect(400);

    expect(response.body.error).toEqual(expect.any(String));
    expect((await Event.findById(event.id)).seatsAvailable).toBe(10);
  });

  test('returns 404 for a missing event and 400 for an invalid ID', async () => {
    const authorization = await adminAuthorization();
    await request(app).post('/api/events/507f1f77bcf86cd799439011/add-seats').set('Authorization', authorization).send({ seats: 1 }).expect(404);
    await request(app).post('/api/events/not-an-id/add-seats').set('Authorization', authorization).send({ seats: 1 }).expect(400);
  });
});
