import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Edit2, Trash2, PlusCircle, AlertCircle, CheckCircle2 } from 'lucide-react';
import { deleteEvent, fetchEvents } from '../services/eventService';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import { formatCurrency, formatDateTime, extractErrorMessage } from '../utils/formatters';

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Manage Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Edit schedules, add seat capacity, or remove unpublished events.
          </p>
        </div>
        <Link
          to="/admin/events/new"
          className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
        >
          <CalendarPlus className="h-4 w-4" />
          Create Event
        </Link>
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading events...</div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">
            No events found. Click &ldquo;Create Event&rdquo; to publish your first event.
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
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="font-bold text-slate-900">{event.name}</div>
                      <div className="font-mono text-xs text-slate-400">{event.eventCode}</div>
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={event.category} />
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      <div>{formatDateTime(event.dateTime)}</div>
                      <div className="text-xs text-slate-400">{event.venue}</div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {formatCurrency(event.ticketPrice)}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-800">{event.availableSeats}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/events/${event.id}/add-seats`}
                          title="Add seats"
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          Seats
                        </Link>
                        <Link
                          to={`/admin/events/${event.id}/edit`}
                          title="Edit event"
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setEventToDelete(event)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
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
    </div>
  );
}
