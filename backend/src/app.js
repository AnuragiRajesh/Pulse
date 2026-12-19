const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const { notFound, errorHandler } = require('./middleware/error');

/** Build the Express app. Exported separately from server.js so tests can import it. */
function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(
    cors({
      origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',').map((s) => s.trim()),
    }),
  );
  app.use(compression());
  // JSON bodies are small; images use multipart. Base64 text fallback is small too.
  app.use(express.json({ limit: '2mb' }));

  // Basic rate limit for the whole API.
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 600,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      message: { success: false, data: null, message: 'Too many requests, please slow down' },
    }),
  );

  app.get('/health', (_req, res) => {
    res.json({ success: true, data: { status: 'ok', uptime: process.uptime() }, message: 'healthy' });
  });

  app.get('/', (_req, res) => {
    res.json({ success: true, data: { name: 'Pulse API', version: '1.0.0' }, message: 'Pulse API is running' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/posts', postRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
