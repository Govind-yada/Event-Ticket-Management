const dotenv = require('dotenv');
const { connectDatabase, disconnectDatabase } = require('../config/db');
const { getEnvConfig } = require('../config/env');
const Event = require('../models/Event');
const { seedAdmin } = require('./seedAdmin');

dotenv.config();

const daysFromNow = (days, hour = 18) => {
  const d = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const SAMPLE_EVENTS = [
  {
    eventCode: 'TECH-2027-01',
    name: 'Global Cloud & AI Architecture Summit',
    venue: 'Moscone West Convention Center',
    category: 'Technology',
    description:
      'Deep-dive keynotes and hands-on architecture workshops on distributed systems, LLM tooling, and resilient cloud platforms.',
    dateTime: daysFromNow(14, 9),
    ticketPrice: 149,
    availableSeats: 180,
  },
  {
    eventCode: 'MUS-2027-02',
    name: 'Midnight Symphony & Electronic Fusion',
    venue: 'Symphony Hall Grand Auditorium',
    category: 'Music',
    description:
      'A live orchestral ensemble paired with analog synthesizers and spatial sound design.',
    dateTime: daysFromNow(21, 20),
    ticketPrice: 79.5,
    availableSeats: 95,
  },
  {
    eventCode: 'CONF-2027-03',
    name: 'Software Craftsmanship & XP Forum',
    venue: 'TechHub Innovation Arena',
    category: 'Conference',
    description:
      'Practitioners share real-world stories on TDD, evolutionary architecture, pair programming, and sustainable delivery.',
    dateTime: daysFromNow(28, 10),
    ticketPrice: 95,
    availableSeats: 120,
  },
  {
    eventCode: 'WRK-2027-04',
    name: 'Full-Stack React & Node Performance Lab',
    venue: 'Downtown Foundry Studio',
    category: 'Workshop',
    description:
      'Interactive 4-hour engineering lab covering concurrency-safe APIs, React rendering patterns, and MongoDB indexing.',
    dateTime: daysFromNow(35, 14),
    ticketPrice: 45,
    availableSeats: 32,
  },
  {
    eventCode: 'COM-2027-05',
    name: 'Late Night Stand-Up Showcase',
    venue: 'Velvet Comedy Theater',
    category: 'Comedy',
    description:
      'Five acclaimed touring comedians performing fresh sets in an intimate downtown theater.',
    dateTime: daysFromNow(40, 21),
    ticketPrice: 35,
    availableSeats: 64,
  },
  {
    eventCode: 'SPT-2027-06',
    name: 'Metro City Championship Finals',
    venue: 'Olympic Indoor Stadium',
    category: 'Sports',
    description:
      'Championship finals night featuring top regional teams and courtside fan experiences.',
    dateTime: daysFromNow(48, 19),
    ticketPrice: 110,
    availableSeats: 240,
  },
];

async function seedDemoData() {
  const { mongoUri } = getEnvConfig();
  await connectDatabase(mongoUri);
  await seedAdmin();

  for (const sample of SAMPLE_EVENTS) {
    await Event.updateOne({ eventCode: sample.eventCode }, { $setOnInsert: sample }, { upsert: true });
  }

  console.info('Demo admin and sample events seeded successfully.');
  await disconnectDatabase();
}

if (require.main === module) {
  seedDemoData().catch(async (err) => {
    console.error('Demo seed failed:', err.message);
    await disconnectDatabase();
    process.exit(1);
  });
}

module.exports = { seedDemoData };
