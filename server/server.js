const { env, assertValidEnv } = require('./config/env');

let server;
let shuttingDown = false;

const shutdown = async (reason) => {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`\n[shutdown] ${reason}`);

  const forceTimer = setTimeout(() => {
    console.error('[shutdown] forced exit after timeout');
    process.exit(1);
  }, 10000);
  forceTimer.unref();

  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await require('mongoose').disconnect();
    clearTimeout(forceTimer);
    process.exit(0);
  } catch (error) {
    console.error('[shutdown] error', error);
    process.exit(1);
  }
};

const start = async () => {
  assertValidEnv();

  const app = require('./app');
  const connectDB = require('./config/db');

  await connectDB(env.mongoUri);

  if (!env.cloudinaryEnabled) {
    console.warn('[config] Cloudinary is not configured — image uploads will be unavailable.');
  }
  if (!env.emailEnabled) {
    console.warn('[config] SMTP is not configured — confirmation emails will be logged instead of sent.');
  }

  server = app.listen(env.port, () => {
    console.log(`Green Hilton API listening on port ${env.port} (${env.nodeEnv})`);
  });
};

process.on('SIGINT', () => shutdown('SIGINT received'));
process.on('SIGTERM', () => shutdown('SIGTERM received'));
process.on('unhandledRejection', (reason) => {
  console.error('[fatal] unhandled promise rejection', reason);
  shutdown('unhandled rejection');
});

start().catch((error) => {
  console.error('[fatal] failed to start server:', error.message);
  process.exit(1);
});
