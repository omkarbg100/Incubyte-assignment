require('dotenv').config();

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = require('./app');
const User = require('./models/User');

const PORT = Number(process.env.PORT || 5000);
const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/events';

async function seedAdmin() {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || '';
  if (!adminEmail) return;

  let admin = await User.findOne({ email: adminEmail });
  if (admin) {
    if (admin.role !== 'admin') {
      admin.role = 'admin';
      await admin.save();
    }
    return;
  }

  if (!adminPassword) {
    console.warn('ADMIN_EMAIL is set but ADMIN_PASSWORD is not; no admin account was created.');
    return;
  }

  const passwordHash = await bcrypt.hash(adminPassword, Number(process.env.BCRYPT_ROUNDS || 12));
  admin = await User.create({ name: process.env.ADMIN_NAME || 'Administrator', email: adminEmail, passwordHash, role: 'admin' });
}

async function startServer() {
  try {
    await mongoose.connect(MONGO_URI);
    await seedAdmin();
    app.listen(PORT, () => console.log(`BandBook server listening on port ${PORT}`));
  } catch (error) {
    console.error('Unable to start server:', error instanceof Error ? error.name : 'UnknownError');
    console.error('Check MongoDB connectivity and required environment variables.');
    process.exit(1);
  }
}

if (require.main === module) startServer();

module.exports = { seedAdmin, startServer };
