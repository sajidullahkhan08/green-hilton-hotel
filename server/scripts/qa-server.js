process.env.NODE_ENV = 'development';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'qa-only-secret-change-me-0123456789';
process.env.CLIENT_URL = 'http://localhost:5173,http://127.0.0.1:5173';
process.env.SMTP_HOST = '';
process.env.SMTP_EMAIL = '';
process.env.SMTP_PASSWORD = '';

const { MongoMemoryServer } = require('mongodb-memory-server');

const start = async () => {
  const mongo = await MongoMemoryServer.create({ instance: { dbName: 'green-hilton-qa' } });
  process.env.MONGO_URI = mongo.getUri();

  const mongoose = require('mongoose');
  await mongoose.connect(process.env.MONGO_URI);

  const { seedDatabase, DEMO_PASSWORDS } = require('../seed');
  await seedDatabase();

  const app = require('../app');
  const server = app.listen(process.env.PORT || 5000, () => {
    console.log(`QA API ready: http://localhost:${process.env.PORT || 5000}/api/health`);
    console.log(`In-memory database: ${mongo.getUri()}`);
    console.log('Demo logins:');
    console.log(`  owner@greenhilton.pk / ${DEMO_PASSWORDS.owner}`);
    console.log(`  manager@greenhilton.pk / ${DEMO_PASSWORDS.manager}`);
    console.log(`  reception@greenhilton.pk / ${DEMO_PASSWORDS.receptionist}`);
    console.log(`  guest@greenhilton.pk / ${DEMO_PASSWORDS.guest}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect();
      await mongo.stop();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
};

start().catch((error) => {
  console.error('QA server failed:', error);
  process.exit(1);
});
