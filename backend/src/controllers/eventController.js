const eventService = require('../services/eventService');
const {
  validateCreateEventInput,
  validateUpdateEventInput,
  validateAddSeatsInput,
  validateSearchQuery,
  parsePagination,
} = require('../validators/eventValidator');
const AppError = require('../utils/AppError');

/**
 * Handle POST /api/events.
 */
async function createEvent(req, res, next) {
  try {
    const validation = validateCreateEventInput(req.body);
    if (!validation.isValid) {
      throw new AppError(validation.errors[0], 400, validation.errors);
    }

    const event = await eventService.createEvent(validation.value);
    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data: { event },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handle GET /api/events.
 */
async function listEvents(req, res, next) {
  try {
    const pagination = parsePagination(req.query);
    const includePast = req.user.role === 'admin' && req.query.includePast === 'true';
    const result = await eventService.listEvents({ ...pagination, includePast });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handle GET /api/events/search.
 */
async function searchEvents(req, res, next) {
  try {
    const validation = validateSearchQuery(req.query);
    if (!validation.isValid) {
      throw new AppError(validation.errors[0], 400, validation.errors);
    }

    const result = await eventService.searchEvents(validation.value);
    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handle GET /api/events/:id.
 */
async function getEventById(req, res, next) {
  try {
    const event = await eventService.getEventById(req.params.id);
    return res.status(200).json({
      success: true,
      data: { event },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handle PUT /api/events/:id.
 */
async function updateEvent(req, res, next) {
  try {
    const validation = validateUpdateEventInput(req.body);
    if (!validation.isValid) {
      throw new AppError(validation.errors[0], 400, validation.errors);
    }

    const event = await eventService.updateEvent(req.params.id, validation.value);
    return res.status(200).json({
      success: true,
      message: 'Event updated successfully.',
      data: { event },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handle DELETE /api/events/:id.
 */
async function deleteEvent(req, res, next) {
  try {
    const event = await eventService.deleteEvent(req.params.id);
    return res.status(200).json({
      success: true,
      message: 'Event deleted successfully.',
      data: { event },
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * Handle POST /api/events/:id/add-seats.
 */
async function addSeats(req, res, next) {
  try {
    const validation = validateAddSeatsInput(req.body);
    if (!validation.isValid) {
      throw new AppError(validation.errors[0], 400, validation.errors);
    }

    const event = await eventService.addSeatsToEvent(req.params.id, validation.value.seats);
    return res.status(200).json({
      success: true,
      message: `${validation.value.seats} seat(s) added successfully.`,
      data: { event },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createEvent,
  listEvents,
  searchEvents,
  getEventById,
  updateEvent,
  deleteEvent,
  addSeats,
};
