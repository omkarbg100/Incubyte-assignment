const path = require('path');

const cors = require('cors');
const express = require('express');

const errorHandler = require('./middleware/errorHandler');
const authRoutes = require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const eventRoutes = require('./routes/eventRoutes');

function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes);
  app.use('/api/events', eventRoutes);
  app.use('/api/bookings', bookingRoutes);

  const publicDirectory = path.join(__dirname, 'public');
  app.use(express.static(publicDirectory));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(publicDirectory, 'index.html'), (error) => {
      if (error) next(error);
    });
  });

  app.use((req, res) => {
    if (req.path.startsWith('/api')) {
      res.status(404).json({ error: 'API endpoint not found.' });
      return;
    }
    res.status(404).json({ error: 'Not found.' });
  });

  app.use(errorHandler);
  return app;
}

module.exports = createApp();
module.exports.createApp = createApp;
