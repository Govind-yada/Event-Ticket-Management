import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { cancelBooking, fetchMyBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import ConfirmModal from '../components/ConfirmModal';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import { PageTransition } from '../components/ui/MotionPrimitives';
import {
  formatCurrency,
  formatDateTime,
  extractErrorMessage,
  isEventStarted,
} from '../utils/formatters';
import { getEventImage } from '../utils/eventImages';

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filterTab, setFilterTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchMyBookings();
      setBookings(data || []);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load your bookings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const filteredBookings = useMemo(() => {
    if (filterTab === 'all') return bookings;
    return bookings.filter((b) => b.status === filterTab);
  }, [bookings, filterTab]);

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;
    setCancelling(true);
    setError('');
    setFeedback('');

    try {
      await cancelBooking(selectedBooking.id);
      setBookings((prev) =>
        prev.map((b) =>
          b.id === selectedBooking.id
            ? { ...b, status: 'cancelled', cancelledAt: new Date().toISOString() }
            : b
        )
      );
      setFeedback('Booking cancelled successfully. Your seats have been released.');
      setSelectedBooking(null);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to cancel booking.'));
      setSelectedBooking(null);
    } finally {
      setCancelling(false);
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">My Bookings</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your confirmed tickets and manage pre-event cancellations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            {[
              { id: 'all', label: `All (${bookings.length})` },
              {
                id: 'confirmed',
                label: `Confirmed (${bookings.filter((b) => b.status === 'confirmed').length})`,
              },
              {
                id: 'cancelled',
                label: `Cancelled (${bookings.filter((b) => b.status === 'cancelled').length})`,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filterTab === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <Link
            to="/events"
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition"
          >
            Browse Events
          </Link>
        </div>
      </div>

      <AlertBanner type="success" message={feedback} />
      <AlertBanner type="error" message={error} />

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-white border border-slate-200 animate-pulse" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-900">No bookings in this view</h3>
          <p className="mt-1 text-sm text-slate-500">
            Explore upcoming events and reserve your first tickets.
          </p>
          <Link
            to="/events"
            className="mt-4 inline-block rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Find Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((booking) => {
            const event = booking.eventId;
            const started = event?.dateTime ? isEventStarted(event.dateTime) : false;
            const isCancelled = booking.status === 'cancelled';
            const canCancel = booking.status === 'confirmed' && !started;

            return (
              <div
                key={booking.id}
                className={`flex flex-col md:flex-row md:items-center justify-between gap-5 rounded-2xl border p-5 sm:p-6 shadow-card transition ${
                  isCancelled
                    ? 'border-slate-200/70 bg-slate-50/70 opacity-85'
                    : 'border-slate-200/90 bg-white hover:border-brand-200'
                }`}
              >
                <div className="flex items-start gap-4">
                  <img
                    src={getEventImage(event)}
                    alt={event?.name || 'Event'}
                    className="hidden sm:block h-20 w-28 rounded-xl object-cover shrink-0 bg-slate-200"
                  />
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge label={booking.status} />
                      {event?.category && <StatusBadge label={event.category} />}
                      <span className="font-mono text-xs text-slate-400">
                        #{booking.id.slice(-8)}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900">
                      {event?.name || 'Event Booking'}
                    </h3>

                    <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                      {event?.dateTime && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          {formatDateTime(event.dateTime)}
                        </span>
                      )}
                      {event?.venue && (
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="h-4 w-4 text-slate-400" />
                          {event.venue}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-800">
                        <Ticket className="h-4 w-4 text-brand-600" />
                        {booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5 border-t md:border-t-0 pt-4 md:pt-0 border-slate-100 shrink-0">
                  <div className="text-left md:text-right">
                    <span className="block text-xs text-slate-400">Total Amount</span>
                    <span className="text-xl font-extrabold text-slate-900 tabular-nums">
                      {formatCurrency(booking.totalPrice)}
                    </span>
                  </div>

                  {canCancel ? (
                    <Button
                      variant="dangerOutline"
                      onClick={() => setSelectedBooking(booking)}
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel Booking
                    </Button>
                  ) : (
                    <span className="text-xs font-semibold text-slate-400">
                      {isCancelled ? 'Cancelled' : 'Cancellation closed'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(selectedBooking)}
        title="Cancel this booking?"
        description={`You are about to cancel ${selectedBooking?.tickets} ticket(s) for ${
          selectedBooking?.eventId?.name || 'this event'
        }. Seats will be released immediately.`}
        confirmLabel="Yes, Cancel Booking"
        isLoading={cancelling}
        onConfirm={handleConfirmCancel}
        onClose={() => setSelectedBooking(null)}
      />
    </PageTransition>
  );
}
