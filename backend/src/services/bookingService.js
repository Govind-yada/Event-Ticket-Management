const mongoose = require('mongoose');
const Event = require('../models/Event');
const Booking = require('../models/Booking');
const AppError = require('../utils/AppError');

/**
 * Atomically reserve seats and persist a confirmed booking.
 * Uses conditional atomic decrement + compensating rollback on failure.
 */
async function bookTickets({ userId, eventId, tickets }) {
  if (!mongoose.Types.ObjectId.isValid(eventId)) {
    throw new AppError('Invalid event identifier.', 400);
  }

  const now = new Date();
  const reservedEvent = await Event.findOneAndUpdate(
    {
      _id: eventId,
      dateTime: { $gt: now },
      availableSeats: { $gte: tickets },
    },
    {
      $inc: { availableSeats: -tickets },
    },
    { new: true }
  );

  if (!reservedEvent) {
    const existingEvent = await Event.findById(eventId);
    if (!existingEvent) {
      throw new AppError('Event not found.', 404);
    }
    if (existingEvent.dateTime <= now) {
      throw new AppError('Cannot book tickets for an event that has already started.', 400);
    }
    if (existingEvent.availableSeats === 0) {
      throw new AppError('This event is sold out.', 409);
    }
    throw new AppError(
      `Only ${existingEvent.availableSeats} seat(s) available for this event.`,
      409
    );
  }

  const unitPrice = Number(reservedEvent.ticketPrice);
  const totalPrice = Number((unitPrice * tickets).toFixed(2));

  try {
    const booking = await Booking.create({
      userId,
      eventId,
      tickets,
      ticketPrice: unitPrice,
      totalPrice,
      bookingDate: new Date(),
      status: 'confirmed',
    });

    return {
      booking: booking.toJSON(),
      event: reservedEvent.toJSON ? reservedEvent.toJSON() : reservedEvent,
    };
  } catch (err) {
    // Compensating rollback ensures seats are never leaked if booking persistence fails.
    await Event.findByIdAndUpdate(eventId, { $inc: { availableSeats: tickets } });
    throw err;
  }
}

/**
 * List all bookings belonging to the authenticated user.
 */
async function getUserBookings(userId) {
  const bookings = await Booking.find({ userId })
    .populate('eventId', 'eventCode name venue category dateTime ticketPrice availableSeats')
    .sort({ bookingDate: -1 });

  return bookings.map((booking) => booking.toJSON());
}

/**
 * List all bookings with summary statistics (Admin only).
 */
async function getAllBookings({ page = 1, limit = 50, skip = 0 } = {}) {
  const [bookings, total, confirmedAgg] = await Promise.all([
    Booking.find({})
      .populate('userId', 'name email role')
      .populate('eventId', 'eventCode name venue category dateTime ticketPrice')
      .sort({ bookingDate: -1 })
      .skip(skip)
      .limit(limit),
    Booking.countDocuments({}),
    Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$totalPrice' },
          tickets: { $sum: '$tickets' },
        },
      },
    ]),
  ]);

  const confirmedStats = confirmedAgg.find((item) => item._id === 'confirmed') || {
    count: 0,
    revenue: 0,
    tickets: 0,
  };
  const cancelledStats = confirmedAgg.find((item) => item._id === 'cancelled') || {
    count: 0,
    revenue: 0,
    tickets: 0,
  };

  return {
    bookings: bookings.map((booking) => booking.toJSON()),
    stats: {
      totalBookings: total,
      confirmedBookings: confirmedStats.count,
      cancelledBookings: cancelledStats.count,
      totalRevenue: Number(confirmedStats.revenue.toFixed(2)),
      totalTicketsSold: confirmedStats.tickets,
    },
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

/**
 * Cancel a confirmed booking owned by the user before the event starts.
 * Uses an atomic status guard so concurrent cancellation requests cannot double-restore seats.
 */
async function cancelBooking({ userId, bookingId }) {
  if (!mongoose.Types.ObjectId.isValid(bookingId)) {
    throw new AppError('Invalid booking identifier.', 400);
  }

  const booking = await Booking.findById(bookingId);
  if (!booking) {
    throw new AppError('Booking not found.', 404);
  }

  if (booking.userId.toString() !== userId) {
    throw new AppError('You are not authorized to cancel this booking.', 403);
  }

  if (booking.status === 'cancelled') {
    throw new AppError('Booking has already been cancelled.', 409);
  }

  const event = await Event.findById(booking.eventId);
  if (!event) {
    throw new AppError('Associated event not found.', 404);
  }

  if (event.dateTime <= new Date()) {
    throw new AppError('Cannot cancel booking after the event has already started.', 400);
  }

  const cancelledBooking = await Booking.findOneAndUpdate(
    { _id: bookingId, userId, status: 'confirmed' },
    { $set: { status: 'cancelled', cancelledAt: new Date() } },
    { new: true }
  );

  if (!cancelledBooking) {
    throw new AppError('Booking has already been cancelled.', 409);
  }

  try {
    const updatedEvent = await Event.findByIdAndUpdate(
      cancelledBooking.eventId,
      { $inc: { availableSeats: cancelledBooking.tickets } },
      { new: true }
    );

    return {
      booking: cancelledBooking.toJSON ? cancelledBooking.toJSON() : cancelledBooking,
      event: updatedEvent && updatedEvent.toJSON ? updatedEvent.toJSON() : updatedEvent,
    };
  } catch (err) {
    // Compensating rollback ensures status remains consistent if seat restoration fails.
    await Booking.findByIdAndUpdate(bookingId, {
      $set: { status: 'confirmed', cancelledAt: null },
    });
    throw err;
  }
}

module.exports = {
  bookTickets,
  getUserBookings,
  getAllBookings,
  cancelBooking,
};
