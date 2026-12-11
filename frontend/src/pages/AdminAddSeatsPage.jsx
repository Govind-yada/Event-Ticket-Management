import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, PlusCircle, AlertCircle } from 'lucide-react';
import { addSeatsToEvent, fetchEventById } from '../services/eventService';
import { extractErrorMessage, formatDateTime } from '../utils/formatters';

export default function AdminAddSeatsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [seats, setSeats] = useState(10);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEventById(id)
      .then((data) => setEvent(data))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load event.')))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const parsedSeats = Number(seats);
    if (!Number.isInteger(parsedSeats) || parsedSeats < 1) {
      setError('Please enter a whole number of seats (at least 1).');
      return;
    }

    setSubmitting(true);
    try {
      await addSeatsToEvent(id, parsedSeats);
      navigate('/admin/events');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to add seats.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-sm text-slate-500">Loading event...</div>;
  }

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Events
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-900">Add Seats</h1>
        {event && (
          <div className="mt-4 rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <p className="font-bold text-slate-900">{event.name}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              {event.eventCode} &bull; {formatDateTime(event.dateTime)}
            </p>
            <p className="mt-2 text-sm font-semibold text-brand-700">
              Current available seats: {event.availableSeats}
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="seats-to-add" className="block text-sm font-medium text-slate-700 mb-1">
              Additional Seats to Release
            </label>
            <input
              id="seats-to-add"
              type="number"
              min="1"
              step="1"
              required
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-semibold focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            <PlusCircle className="h-4 w-4" />
            {submitting ? 'Updating inventory...' : 'Add Seats'}
          </button>
        </form>
      </div>
    </div>
  );
}
