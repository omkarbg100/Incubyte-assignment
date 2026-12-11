const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const AppError = require('../utils/AppError');
const getJwtSecret = require('../utils/jwtSecret');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function requireNonEmptyString(value, fieldName) {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new AppError(400, `${fieldName} is required.`, 'VALIDATION_ERROR');
  }
  return value.trim();
}

function validateEmail(email) {
  const normalizedEmail = requireNonEmptyString(email, 'Email').toLowerCase();
  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw new AppError(400, 'Email must be a valid email address.', 'VALIDATION_ERROR');
  }
  return normalizedEmail;
}

function signToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' },
  );
}

function publicUser(user) {
  return typeof user.toPublicJSON === 'function' ? user.toPublicJSON() : user;
}

async function register(input = {}) {
  const name = requireNonEmptyString(input.name, 'Name');
  const email = validateEmail(input.email);
  if (typeof input.password !== 'string' || input.password.length === 0) {
    throw new AppError(400, 'Password is required.', 'VALIDATION_ERROR');
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError(409, 'An account with this email is already registered.', 'EMAIL_ALREADY_EXISTS');
  }

  const passwordHash = await bcrypt.hash(input.password, Number(process.env.BCRYPT_ROUNDS || 12));
  let user;
  try {
    user = await User.create({ name, email, passwordHash, role: 'user' });
  } catch (error) {
    if (error && error.code === 11000) {
      throw new AppError(409, 'An account with this email is already registered.', 'EMAIL_ALREADY_EXISTS');
    }
    throw error;
  }

  return { token: signToken(user), user: publicUser(user) };
}

async function login(input = {}) {
  let email;
  try {
    email = validateEmail(input.email);
  } catch (_error) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }
  if (typeof input.password !== 'string' || input.password.length === 0) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  const user = await User.findOne({ email }).select('+passwordHash');
  const passwordMatches = user ? await bcrypt.compare(input.password, user.passwordHash) : false;
  if (!user || !passwordMatches) {
    throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
  }

  return { token: signToken(user), user: publicUser(user) };
}

module.exports = { register, login };
