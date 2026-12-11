import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, PlusCircle } from 'lucide-react';
import { addSeatsToEvent, fetchEventById } from '../services/eventService';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import { PageTransition } from '../components/ui/MotionPrimitives';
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
    <PageTransition className="max-w-lg mx-auto space-y-6">
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Events
      </Link>

      <div className="ep-card p-6 sm:p-8">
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

        <AlertBanner message={error} className="mt-4" />

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="seats-to-add"
              className="block text-sm font-semibold text-slate-700 mb-1"
            >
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
              className="ep-input font-semibold"
            />
          </div>

          <Button type="submit" size="lg" loading={submitting} className="w-full">
            <PlusCircle className="h-4 w-4" />
            {submitting ? 'Updating inventory...' : 'Add Seats'}
          </Button>
        </form>
      </div>
    </PageTransition>
  );
}
