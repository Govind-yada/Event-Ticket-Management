import api from './api';

export async function fetchEvents(params = {}) {
  const { data } = await api.get('/events', { params });
  return data.data;
}

export async function searchEvents(params = {}) {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== null && value !== undefined)
  );
  const { data } = await api.get('/events/search', { params: cleanParams });
  return data.data;
}

export async function fetchEventById(id) {
  const { data } = await api.get(`/events/${id}`);
  return data.data.event;
}

export async function createEvent(payload) {
  const { data } = await api.post('/events', payload);
  return data.data.event;
}

export async function updateEvent(id, payload) {
  const { data } = await api.put(`/events/${id}`, payload);
  return data.data.event;
}

export async function deleteEvent(id) {
  const { data } = await api.delete(`/events/${id}`);
  return data.data.event;
}

export async function addSeatsToEvent(id, seats) {
  const { data } = await api.post(`/events/${id}/add-seats`, { seats });
  return data.data.event;
}
