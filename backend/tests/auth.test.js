const request = require('supertest');

const app = require('../app');
const User = require('../models/User');
const {
  clearDatabase,
  connectTestDatabase,
  disconnectTestDatabase,
} = require('./helpers');

process.env.JWT_SECRET = 'test-secret';
process.env.NODE_ENV = 'test';

beforeAll(async () => {
  await connectTestDatabase();
});

beforeEach(async () => {
  await clearDatabase();
});

afterAll(async () => {
  await disconnectTestDatabase();
});

describe('POST /api/auth/register', () => {
  const validRegistration = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'correct-horse-battery-staple',
  };

  test('registers a regular user and returns a JWT without exposing secrets', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validRegistration)
      .expect(201);

    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      name: validRegistration.name,
      email: validRegistration.email,
      role: 'user',
    });
    expect(response.body.user.password).toBeUndefined();
    expect(response.body.user.passwordHash).toBeUndefined();

    const savedUser = await User.findOne({ email: validRegistration.email }).select('+passwordHash');
    expect(savedUser).not.toBeNull();
    expect(savedUser.passwordHash).not.toBe(validRegistration.password);
    expect(savedUser.role).toBe('user');
  });

  test('normalizes email and rejects duplicate registration clearly', async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, email: 'ADA@example.com' })
      .expect(201);

    const response = await request(app)
      .post('/api/auth/register')
      .send(validRegistration)
      .expect(409);

    expect(response.body.error).toMatch(/already.*registered|already exists/i);
  });

  test.each([
    ['missing name', { email: 'a@example.com', password: 'password' }],
    ['invalid email', { name: 'Ada', email: 'not-an-email', password: 'password' }],
    ['missing password', { name: 'Ada', email: 'a@example.com' }],
    ['empty password', { name: 'Ada', email: 'a@example.com', password: '' }],
  ])('rejects %s without creating an account', async (_label, body) => {
    const response = await request(app).post('/api/auth/register').send(body).expect(400);
    expect(response.body.error).toEqual(expect.any(String));
    expect(await User.countDocuments()).toBe(0);
  });

  test('does not allow a client to self-register as an admin', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, role: 'admin' })
      .expect(201);

    expect(response.body.user.role).toBe('user');
    expect((await User.findOne({ email: validRegistration.email })).role).toBe('user');
  });
});

describe('POST /api/auth/login', () => {
  test('logs in a registered user and returns a JWT', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'correct-password',
    }).expect(201);

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ADA@example.com', password: 'correct-password' })
      .expect(200);

    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({ email: 'ada@example.com', role: 'user' });
  });

  test.each([
    ['wrong password', { email: 'ada@example.com', password: 'wrong-password' }],
    ['unknown email', { email: 'nobody@example.com', password: 'correct-password' }],
    ['invalid email', { email: 'not-an-email', password: 'correct-password' }],
    ['missing password', { email: 'ada@example.com' }],
  ])('rejects %s', async (_label, body) => {
    await User.create({
      name: 'Ada',
      email: 'ada@example.com',
      passwordHash: await bcryptHash('correct-password'),
      role: 'user',
    });

    const response = await request(app).post('/api/auth/login').send(body).expect(401);
    expect(response.body.error).toEqual(expect.any(String));
    expect(response.body.token).toBeUndefined();
  });
});

describe('token-protected API access', () => {
  test('rejects requests without a token', async () => {
    const response = await request(app).get('/api/events').expect(401);
    expect(response.body.error).toMatch(/authentication|token|log in/i);
  });

  test('rejects malformed and invalid tokens', async () => {
    await request(app).get('/api/events').set('Authorization', 'Bearer nope').expect(401);
    await request(app).get('/api/events').set('Authorization', 'Basic abc').expect(401);
  });
});

async function bcryptHash(password) {
  const bcrypt = require('bcryptjs');
  return bcrypt.hash(password, 4);
}
