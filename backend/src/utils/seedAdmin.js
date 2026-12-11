const dotenv = require('dotenv');
const { connectDatabase, disconnectDatabase } = require('../config/db');
const { getEnvConfig } = require('../config/env');
const User = require('../models/User');

dotenv.config();

/**
 * Idempotently seed the initial admin account using controlled config or env vars.
 */
async function seedAdmin(options = {}) {
  const name = (options.name || process.env.ADMIN_NAME || 'System Admin').trim();
  const email = (options.email || process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = options.password || process.env.ADMIN_PASSWORD || '';

  if (!email || !password) {
    throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be provided to seed an admin user.');
  }

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({
      name,
      email,
      password,
      role: 'admin',
    });
  } else if (admin.role !== 'admin') {
    admin.role = 'admin';
    await admin.save();
  }

  return admin.toJSON();
}

if (require.main === module) {
  const { mongoUri } = getEnvConfig();
  connectDatabase(mongoUri)
    .then(() => seedAdmin())
    .then((admin) => {
      console.info(`Admin ready: ${admin.email}`);
      return disconnectDatabase();
    })
    .catch(async (err) => {
      console.error('Admin seed failed:', err.message);
      await disconnectDatabase();
      process.exit(1);
    });
}

module.exports = { seedAdmin };
