const MAX_PAGE_LIMIT = 50;
const DEFAULT_PAGE_LIMIT = 10;

/**
 * Parse positive or zero finite number strictly (rejects booleans, arrays, objects, blank strings).
 */
function parseFiniteNumber(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const isValidType =
    typeof value === 'number' || (typeof value === 'string' && value.trim() !== '');
  if (!isValidType) {
    return NaN;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : NaN;
}

/**
 * Parse a valid Date from string or Date.
 * When endOfDay is true and value is a date-only string (YYYY-MM-DD), expand to 23:59:59.999Z.
 */
function parseDateValue(value, { endOfDay = false } = {}) {
  if (!value) {
    return null;
  }
  if (endOfDay && typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    const end = new Date(`${value.trim()}T23:59:59.999Z`);
    return Number.isNaN(end.getTime()) ? null : end;
  }
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/**
 * Validate event creation payload.
 */
function validateCreateEventInput(input = {}) {
  const errors = [];
  const eventCode = typeof input.eventCode === 'string' ? input.eventCode.trim().toUpperCase() : '';
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const venue = typeof input.venue === 'string' ? input.venue.trim() : '';
  const category = typeof input.category === 'string' ? input.category.trim() : '';
  const description = typeof input.description === 'string' ? input.description.trim() : '';
  const dateTime = parseDateValue(input.dateTime);
  const ticketPrice = parseFiniteNumber(input.ticketPrice);
  const availableSeats = parseFiniteNumber(input.availableSeats);

  if (eventCode.length < 2 || eventCode.length > 40) {
    errors.push('Event code must be between 2 and 40 characters.');
  }
  if (name.length < 2 || name.length > 140) {
    errors.push('Event name must be between 2 and 140 characters.');
  }
  if (venue.length < 2 || venue.length > 160) {
    errors.push('Venue must be between 2 and 160 characters.');
  }
  if (category.length < 2 || category.length > 60) {
    errors.push('Category must be between 2 and 60 characters.');
  }
  if (!dateTime) {
    errors.push('Valid event date and time are required.');
  } else if (dateTime.getTime() <= Date.now()) {
    errors.push('Event date and time must be in the future.');
  }
  if (ticketPrice === null || Number.isNaN(ticketPrice) || ticketPrice < 0) {
    errors.push('Ticket price must be a number greater than or equal to 0.');
  }
  if (
    availableSeats === null ||
    Number.isNaN(availableSeats) ||
    !Number.isInteger(availableSeats) ||
    availableSeats < 0
  ) {
    errors.push('Available seats must be a whole number greater than or equal to 0.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      eventCode,
      name,
      venue,
      category,
      description,
      dateTime,
      ticketPrice: ticketPrice !== null && !Number.isNaN(ticketPrice) ? Number(ticketPrice.toFixed(2)) : ticketPrice,
      availableSeats,
    },
  };
}

/**
 * Validate partial event update payload.
 */
function validateUpdateEventInput(input = {}) {
  const errors = [];
  const value = {};

  if (input.eventCode !== undefined) {
    const code = typeof input.eventCode === 'string' ? input.eventCode.trim().toUpperCase() : '';
    if (code.length < 2 || code.length > 40) {
      errors.push('Event code must be between 2 and 40 characters.');
    } else {
      value.eventCode = code;
    }
  }

  if (input.name !== undefined) {
    const name = typeof input.name === 'string' ? input.name.trim() : '';
    if (name.length < 2 || name.length > 140) {
      errors.push('Event name must be between 2 and 140 characters.');
    } else {
      value.name = name;
    }
  }

  if (input.venue !== undefined) {
    const venue = typeof input.venue === 'string' ? input.venue.trim() : '';
    if (venue.length < 2 || venue.length > 160) {
      errors.push('Venue must be between 2 and 160 characters.');
    } else {
      value.venue = venue;
    }
  }

  if (input.category !== undefined) {
    const category = typeof input.category === 'string' ? input.category.trim() : '';
    if (category.length < 2 || category.length > 60) {
      errors.push('Category must be between 2 and 60 characters.');
    } else {
      value.category = category;
    }
  }

  if (input.description !== undefined) {
    value.description = typeof input.description === 'string' ? input.description.trim() : '';
  }

  if (input.dateTime !== undefined) {
    const dateTime = parseDateValue(input.dateTime);
    if (!dateTime) {
      errors.push('Valid event date and time are required.');
    } else if (dateTime.getTime() <= Date.now()) {
      errors.push('Event date and time must be in the future.');
    } else {
      value.dateTime = dateTime;
    }
  }

  if (input.ticketPrice !== undefined) {
    const price = parseFiniteNumber(input.ticketPrice);
    if (price === null || Number.isNaN(price) || price < 0) {
      errors.push('Ticket price must be a number greater than or equal to 0.');
    } else {
      value.ticketPrice = Number(price.toFixed(2));
    }
  }

  if (input.availableSeats !== undefined) {
    const seats = parseFiniteNumber(input.availableSeats);
    if (seats === null || Number.isNaN(seats) || !Number.isInteger(seats) || seats < 0) {
      errors.push('Available seats must be a whole number greater than or equal to 0.');
    } else {
      value.availableSeats = seats;
    }
  }

  if (Object.keys(value).length === 0 && errors.length === 0) {
    errors.push('At least one valid event field must be provided for update.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value,
  };
}

/**
 * Validate add-seats request payload.
 */
function validateAddSeatsInput(input = {}) {
  const errors = [];
  const seats = parseFiniteNumber(input.seats);

  if (seats === null || Number.isNaN(seats) || !Number.isInteger(seats) || seats < 1) {
    errors.push('Seats to add must be a whole number greater than or equal to 1.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: { seats },
  };
}

/**
 * Validate and normalize pagination parameters.
 */
function parsePagination(query = {}) {
  const rawPage = parseInt(query.page, 10);
  const rawLimit = parseInt(query.limit, 10);

  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const limit =
    Number.isInteger(rawLimit) && rawLimit >= 1
      ? Math.min(rawLimit, MAX_PAGE_LIMIT)
      : DEFAULT_PAGE_LIMIT;

  return { page, limit, skip: (page - 1) * limit };
}

/**
 * Validate event search and filter query parameters.
 */
function validateSearchQuery(query = {}) {
  const errors = [];
  const minPrice = parseFiniteNumber(query.minPrice);
  const maxPrice = parseFiniteNumber(query.maxPrice);
  const startDate = query.startDate ? parseDateValue(query.startDate) : null;
  const endDate = query.endDate ? parseDateValue(query.endDate, { endOfDay: true }) : null;

  if (query.minPrice !== undefined && query.minPrice !== '' && (Number.isNaN(minPrice) || minPrice < 0)) {
    errors.push('minPrice must be a non-negative number.');
  }
  if (query.maxPrice !== undefined && query.maxPrice !== '' && (Number.isNaN(maxPrice) || maxPrice < 0)) {
    errors.push('maxPrice must be a non-negative number.');
  }
  if (
    minPrice !== null &&
    maxPrice !== null &&
    !Number.isNaN(minPrice) &&
    !Number.isNaN(maxPrice) &&
    minPrice > maxPrice
  ) {
    errors.push('minPrice cannot be greater than maxPrice.');
  }
  if (query.startDate && !startDate) {
    errors.push('startDate must be a valid date.');
  }
  if (query.endDate && !endDate) {
    errors.push('endDate must be a valid date.');
  }
  if (startDate && endDate && startDate.getTime() > endDate.getTime()) {
    errors.push('startDate cannot be after endDate.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: {
      q: typeof query.q === 'string' ? query.q.trim() : '',
      name: typeof query.name === 'string' ? query.name.trim() : '',
      venue: typeof query.venue === 'string' ? query.venue.trim() : '',
      category: typeof query.category === 'string' ? query.category.trim() : '',
      minPrice: minPrice !== null && !Number.isNaN(minPrice) ? minPrice : null,
      maxPrice: maxPrice !== null && !Number.isNaN(maxPrice) ? maxPrice : null,
      startDate,
      endDate,
      ...parsePagination(query),
    },
  };
}

module.exports = {
  validateCreateEventInput,
  validateUpdateEventInput,
  validateAddSeatsInput,
  validateSearchQuery,
  parsePagination,
};
