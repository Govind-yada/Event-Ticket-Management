const bookingService = require('../services/bookingService');
const { validateBookTicketsInput } = require('../validators/bookingValidator');
const AppError = require('../utils/AppError');

/**
 * Handle POST /api/events/:id/book.
 */
async function bookEventTickets(req, res, next) {
  try {
    const validation = validateBookTicketsInput(req.body);
    if (!validation.isValid) {
      throw new AppError(validation.errors[0], 400, validation.errors);
    }

    const result = await bookingService.bookTickets({
      userId: req.user._id.toString(),
      eventId: req.params.id,
      tickets: validation.value.tickets,
    });

    return res.status(201).json({
      success: true,
      message: 'Tickets booked successfully.',
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  bookEventTickets,
};
