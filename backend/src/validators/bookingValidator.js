/**
 * Validate ticket booking payload strictly: whole integer >= 1.
 */
function validateBookTicketsInput(input = {}) {
  const errors = [];
  const rawTickets = input.tickets;
  const isValidType =
    typeof rawTickets === 'number' ||
    (typeof rawTickets === 'string' && rawTickets.trim() !== '');
  const tickets = isValidType ? Number(rawTickets) : NaN;

  if (!Number.isFinite(tickets) || !Number.isInteger(tickets) || tickets < 1) {
    errors.push('Tickets must be a whole number greater than or equal to 1.');
  }

  return {
    isValid: errors.length === 0,
    errors,
    value: { tickets },
  };
}

module.exports = {
  validateBookTicketsInput,
};
