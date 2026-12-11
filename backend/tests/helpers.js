const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

async function connectTestDatabase() {
  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri('bandbook-test'));
}

async function clearDatabase() {
  const collections = mongoose.connection.collections;
  await Promise.all(Object.values(collections).map((collection) => collection.deleteMany({})));
}

async function disconnectTestDatabase() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
    mongoServer = undefined;
  }
}

async function createUserWithToken({ role = 'user', email = 'user@example.com', name = 'Test User' } = {}) {
  const User = require('../models/User');
  const passwordHash = await bcrypt.hash('correct-password', 4);
  const user = await User.create({ name, email, passwordHash, role });
  const token = jwt.sign(
    { sub: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' },
  );
  return { user, token, authorization: `Bearer ${token}` };
}

module.exports = {
  connectTestDatabase,
  clearDatabase,
  disconnectTestDatabase,
  createUserWithToken,
};
