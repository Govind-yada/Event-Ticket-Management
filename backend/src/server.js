const { getEnvConfig } = require('./config/env');
const { connectDatabase } = require('./config/db');
const { createApp } = require('./app');
const { seedAdmin } = require('./utils/seedAdmin');

async function startServer() {
  const { port, mongoUri } = getEnvConfig();
  await connectDatabase(mongoUri);

  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    await seedAdmin();
  }

  const app = createApp();

  app.listen(port, () => {
    console.info(`EventPulse API running on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
