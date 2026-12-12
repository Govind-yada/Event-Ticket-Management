const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');

/**
 * Escape RegExp special characters to safely build MongoDB regex queries.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Ensure a route parameter is a valid MongoDB ObjectId.
 */
function ensureValidEventId(eventId) {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new AppError('Invalid event identifier.', 400);
  }
}

/**
 * Create a new event (Admin only).
 */
async function createEvent(payload) {
  const existing = await Event.findOne({ eventCode: payload.eventCode });
  if (existing) {
    throw new AppError(`Event code '${payload.eventCode}' already exists.`, 409);
  }

  const event = await Event.create(payload);
  return event.toJSON();
}

/**
 * Query events with pagination and consistent response shape.
 */
async function findPaginatedEvents(filter, { page, limit, skip }) {
  const [events, total] = await Promise.all([
    Event.find(filter).sort({ dateTime: 1 }).skip(skip).limit(limit),
    Event.countDocuments(filter),
  ]);

  return {
    events: events.map((event) => event.toJSON()),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * List upcoming events with pagination. Admins may optionally include past events.
 */
async function listEvents({ page, limit, skip, includePast = false }) {
  const filter = includePast ? {} : { dateTime: { $gt: new Date() } };
  return findPaginatedEvents(filter, { page, limit, skip });
}

/**
 * Search upcoming events by text, venue, category, date range, and price range.
 */
async function searchEvents(filters) {
  const { q, name, venue, category, minPrice, maxPrice, startDate, endDate, page, limit, skip } =
    filters;
  const query = {};

  const now = new Date();
  if (startDate || endDate) {
    query.dateTime = {};
    query.dateTime.$gt = startDate && startDate > now ? startDate : now;
    if (endDate) {
      query.dateTime.$lte = endDate;
    }
  } else {
    query.dateTime = { $gt: now };
  }

  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    query.$or = [{ name: regex }, { venue: regex }, { category: regex }, { eventCode: regex }];
  }
  if (name) {
    query.name = new RegExp(escapeRegex(name), 'i');
  }
  if (venue) {
    query.venue = new RegExp(escapeRegex(venue), 'i');
  }
  if (category) {
    query.category = new RegExp(escapeRegex(category), 'i');
  }

  if (minPrice !== null || maxPrice !== null) {
    query.ticketPrice = {};
    if (minPrice !== null) {
      query.ticketPrice.$gte = minPrice;
    }
    if (maxPrice !== null) {
      query.ticketPrice.$lte = maxPrice;
    }
  }

  return findPaginatedEvents(query, { page, limit, skip });
}

/**
 * Fetch a single event by ID.
 */
async function getEventById(eventId) {
  ensureValidEventId(eventId);
  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }
  return event.toJSON();
}

/**
 * Update an event by ID (Admin only).
 */
async function updateEvent(eventId, updates) {
  ensureValidEventId(eventId);

  if (updates.eventCode) {
    const duplicate = await Event.findOne({
      eventCode: updates.eventCode,
      _id: { $ne: eventId },
    });
    if (duplicate) {
      throw new AppError(`Event code '${updates.eventCode}' already exists.`, 409);
    }
  }

  const updated = await Event.findByIdAndUpdate(eventId, updates, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new AppError('Event not found.', 404);
  }

  return updated.toJSON();
}

/**
 * Delete an event by ID (Admin only). Prevents deleting events with active confirmed bookings.
 */
async function deleteEvent(eventId) {
  ensureValidEventId(eventId);

  const hasActiveBookings = await Booking.exists({ eventId, status: 'confirmed' });
  if (hasActiveBookings) {
    throw new AppError('Cannot delete an event with active confirmed bookings.', 409);
  }

  const deleted = await Event.findByIdAndDelete(eventId);
  if (!deleted) {
    throw new AppError('Event not found.', 404);
  }

  return deleted.toJSON();
}

/**
 * Atomically add seats to an upcoming event (Admin only).
 */
async function addSeatsToEvent(eventId, seats) {
  ensureValidEventId(eventId);

  const now = new Date();
  const updated = await Event.findOneAndUpdate(
    { _id: eventId, dateTime: { $gt: now } },
    { $inc: { availableSeats: seats } },
    { new: true, runValidators: true }
  );

  if (!updated) {
    const existing = await Event.findById(eventId);
    if (!existing) {
      throw new AppError('Event not found.', 404);
    }
    throw new AppError('Cannot add seats to an event that has already started.', 400);
  }

  return updated.toJSON();
}

module.exports = {
  createEvent,
  listEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeatsToEvent,
};
