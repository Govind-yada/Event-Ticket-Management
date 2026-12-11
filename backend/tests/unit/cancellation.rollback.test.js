const mongoose = require('mongoose');
const Event = require('../../src/models/Event');
const Booking = require('../../src/models/Booking');
const { cancelBooking } = require('../../src/services/bookingService');

jest.mock('../../src/models/Event');
jest.mock('../../src/models/Booking');

describe('bookingService cancellation rollback (Unit)', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('reverts booking status if seat restoration fails', async () => {
    const bookingId = new mongoose.Types.ObjectId().toString();
    const userId = new mongoose.Types.ObjectId().toString();
    const eventId = new mongoose.Types.ObjectId().toString();

    Booking.findById.mockResolvedValue({
      _id: bookingId,
      userId,
      eventId,
      tickets: 3,
      status: 'confirmed',
    });
    Event.findById.mockResolvedValue({
      _id: eventId,
      dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    Booking.findOneAndUpdate.mockResolvedValue({
      _id: bookingId,
      userId,
      eventId,
      tickets: 3,
      status: 'cancelled',
    });
    Event.findByIdAndUpdate.mockRejectedValue(new Error('Seat update failed'));
    Booking.findByIdAndUpdate.mockResolvedValue({});

    await expect(cancelBooking({ userId, bookingId })).rejects.toThrow('Seat update failed');

    expect(Booking.findByIdAndUpdate).toHaveBeenCalledWith(bookingId, {
      $set: { status: 'confirmed', cancelledAt: null },
    });
  });
});
