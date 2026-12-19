const env = require('./config/env');
const { connectDB } = require('./config/db');
const { createApp } = require('./app');
const { isConfigured: cloudinaryReady } = require('./config/cloudinary');

async function start() {
  try {
    await connectDB();
    console.log('[db] MongoDB connected');
    const app = createApp();
    // Render provides PORT; bind to all interfaces so the health check can reach us.
    app.listen(env.port, '0.0.0.0', () => {
      console.log(`[server] Pulse API on port ${env.port} (${env.nodeEnv})`);
      console.log(`[images] ${cloudinaryReady ? 'Cloudinary' : 'base64 fallback'} mode`);
    });
  } catch (err) {
    console.error('[startup] Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
