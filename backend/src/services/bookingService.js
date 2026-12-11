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

module.exports = {
  bookTickets,
};
