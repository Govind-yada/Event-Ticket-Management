const mongoose = require('mongoose');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');
const { bookTickets } = require('../../src/services/bookingService');

jest.mock('../../src/models/Event');
jest.mock('../../src/models/Booking');

describe('bookingService rollback consistency (Unit)', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('restores reserved seats when Booking.create fails after seat decrement', async () => {
    const eventId = new mongoose.Types.ObjectId().toString();
    const userId = new mongoose.Types.ObjectId().toString();

    Event.findOneAndUpdate.mockResolvedValue({
      _id: eventId,
      ticketPrice: 50,
      availableSeats: 8,
    });
    Booking.create.mockRejectedValue(new Error('Simulated DB write failure'));
    Event.findByIdAndUpdate.mockResolvedValue({ _id: eventId, availableSeats: 10 });

    await expect(bookTickets({ userId, eventId, tickets: 2 })).rejects.toThrow(
      'Simulated DB write failure'
    );

    expect(Event.findOneAndUpdate).toHaveBeenCalledTimes(1);
    expect(Event.findByIdAndUpdate).toHaveBeenCalledWith(eventId, {
      $inc: { availableSeats: 2 },
    });
  });
});
