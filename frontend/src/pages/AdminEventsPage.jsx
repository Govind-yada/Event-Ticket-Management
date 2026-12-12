import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Edit2, Trash2, PlusCircle, Search, CalendarX2 } from 'lucide-react';
import { deleteEvent, fetchEvents } from '../services/eventService';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import AlertBanner from '../components/ui/AlertBanner';
import EmptyState from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { formatCurrency, formatDateTime, extractErrorMessage } from '../utils/formatters';

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [eventToDelete, setEventToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchEvents({ page: 1, limit: 50, includePast: true });
      setEvents(data.events || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load events.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return events;
    return events.filter(
      (ev) =>
        ev.name.toLowerCase().includes(q) ||
        ev.eventCode.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.category.toLowerCase().includes(q)
    );
  }, [events, query]);

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;
    setDeleting(true);
    setError('');
    setFeedback('');

    try {
      await deleteEvent(eventToDelete.id);
      setEvents((prev) => prev.filter((e) => e.id !== eventToDelete.id));
      setFeedback(`Deleted event "${eventToDelete.name}".`);
      setEventToDelete(null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to delete event.'));
      setEventToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Manage Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Edit schedules, add seat capacity, or remove unpublished events.
          </p>
        </div>
        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-700 transition"
        >
          <CalendarPlus className="h-4 w-4" />
          Create Event
        </Link>
      </div>

      <AlertBanner type="success" message={feedback} />
      <AlertBanner type="error" message={error} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Filter admin events"
            placeholder="Filter by name, code, venue, or category..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="ep-input pl-10"
          />
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          Showing {filteredEvents.length} of {events.length} events
        </span>
      </div>

      <div className="overflow-hidden ep-card">
        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CalendarX2}
              title={query ? 'No matching events' : 'No events created yet'}
              description={
                query
                  ? 'Try another search term or clear your filter.'
                  : 'Publish your first event to start accepting bookings.'
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Date &amp; Venue</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Seats</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredEvents.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">{event.name}</div>
                      <div className="font-mono text-xs text-slate-400">{event.eventCode}</div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={event.category} />
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <div>{formatDateTime(event.dateTime)}</div>
                      <div className="text-xs text-slate-400">{event.venue}</div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(event.ticketPrice)}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-800 tabular-nums">
                      {event.availableSeats}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/events/${event.id}/add-seats`}
                          title="Add seats"
                          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          Seats
                        </Link>
                        <Link
                          to={`/admin/events/${event.id}/edit`}
                          title="Edit event"
                          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 transition"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEventToDelete(event)}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 transition"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(eventToDelete)}
        title="Delete this event?"
        description={`Are you sure you want to permanently delete "${eventToDelete?.name}"?`}
        confirmLabel="Delete Event"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onClose={() => setEventToDelete(null)}
      />
    </PageTransition>
  );
}
