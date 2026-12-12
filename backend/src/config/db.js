const dns = require('dns');
const mongoose = require('mongoose');

const FALLBACK_DNS_SERVERS = ['8.8.8.8', '1.1.1.1'];
const DNS_PROBE_TIMEOUT_MS = 1500;

/**
 * Ensure SRV/TXT DNS lookups succeed on networks where Node's default c-ares resolver times out.
 */
async function ensureSrvDnsResolution(uri) {
  if (!uri.startsWith('mongodb+srv://')) {
    return;
  }

  dns.setDefaultResultOrder('ipv4first');

  let hostname = '';
  try {
    hostname = new URL(uri).hostname;
  } catch {
    return;
  }

  if (!hostname) {
    return;
  }

  const probeDefaultDns = dns.promises.resolveTxt(hostname).then(() => true).catch(() => false);
  const timeoutPromise = new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), DNS_PROBE_TIMEOUT_MS);
    if (typeof timer.unref === 'function') {
      timer.unref();
    }
  });

  const resolvedWithDefault = await Promise.race([probeDefaultDns, timeoutPromise]);
  if (!resolvedWithDefault) {
    dns.setServers(FALLBACK_DNS_SERVERS);
  }
}

/**
 * Connect to MongoDB using the provided URI.
 * Throws when the connection fails so startup errors are explicit.
 */
async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MongoDB connection URI is required.');
  }

  await ensureSrvDnsResolution(uri);
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  return mongoose.connection;
}

/**
 * Gracefully disconnect from MongoDB.
 */
async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
