import api from './api';

export async function bookTickets(eventId, tickets) {
  const { data } = await api.post(`/events/${eventId}/book`, { tickets });
  return data.data;
}

export async function fetchMyBookings() {
  const { data } = await api.get('/bookings/me');
  return data.data.bookings;
}

export async function fetchAllBookings(params = {}) {
  const { data } = await api.get('/bookings', { params });
  return data.data;
}

export async function cancelBooking(bookingId) {
  const { data } = await api.post(`/bookings/${bookingId}/cancel`);
  return data.data;
}
