import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Ticket,
  ArrowLeft,
  Minus,
  Plus,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { fetchEventById } from '../services/eventService';
import { bookTickets } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDateTime, extractErrorMessage, isEventStarted } from '../utils/formatters';

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [loading, setLoading] = useState(true);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookingError, setBookingError] = useState('');

  useEffect(() => {
    let active = true;
    fetchEventById(id)
      .then((data) => {
        if (active) setEvent(data);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Could not load event details.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto rounded-3xl border border-slate-200 bg-white p-8 animate-pulse space-y-4">
        <div className="h-6 w-28 rounded-full bg-slate-200" />
        <div className="h-9 w-2/3 rounded bg-slate-200" />
        <div className="h-24 w-full rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-2xl mx-auto rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-rose-500" />
        <h2 className="mt-3 text-lg font-bold text-slate-900">Event Unavailable</h2>
        <p className="mt-1 text-sm text-rose-700">{error || 'Event not found.'}</p>
        <Link
          to="/events"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Events
        </Link>
      </div>
    );
  }

  const started = isEventStarted(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const bookingDisabled = started || soldOut || bookingLoading;
  const maxSelectable = Math.max(1, event.availableSeats);
  const totalAmount = Number((event.ticketPrice * tickets).toFixed(2));

  const handleQuantityChange = (nextCount) => {
    if (nextCount < 1) {
      setTickets(1);
      return;
    }
    if (event.availableSeats > 0 && nextCount > event.availableSeats) {
      setTickets(event.availableSeats);
      return;
    }
    setTickets(nextCount);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');

    if (!Number.isInteger(tickets) || tickets < 1) {
      setBookingError('Please select a whole number of tickets (at least 1).');
      return;
    }

    setBookingLoading(true);
    try {
      const result = await bookTickets(event.id, tickets);
      navigate('/bookings/confirmation', {
        state: {
          booking: result.booking,
          event: result.event || event,
        },
      });
    } catch (err) {
      setBookingError(extractErrorMessage(err, 'Unable to complete booking.'));
      // Refresh event in case seat count changed due to concurrent booking
      fetchEventById(id)
        .then((fresh) => setEvent(fresh))
        .catch(() => {});
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Event Details */}
        <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge label={event.category} />
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-600">
              {event.eventCode}
            </span>
            {started && <StatusBadge label="Event Started" variant="cancelled" />}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold text-slate-900">{event.name}</h1>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 rounded-2xl bg-slate-50 p-5 border border-slate-100">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-brand-600 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Date &amp; Time
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">
                  {formatDateTime(event.dateTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-brand-600 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Venue
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-0.5">{event.venue}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Ticket className="h-5 w-5 text-brand-600 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Seat Availability
                </p>
                <p
                  className={`text-sm font-bold mt-0.5 ${
                    soldOut ? 'text-rose-600' : 'text-emerald-700'
                  }`}
                >
                  {soldOut ? 'Sold Out (0 remaining)' : `${event.availableSeats} seats remaining`}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <h2 className="text-base font-bold text-slate-900">About This Event</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {event.description ||
                `Join us at ${event.venue} for ${event.name}. Tickets include full standard entry and instant digital confirmation.`}
            </p>
          </div>
        </div>

        {/* Right: Ticket Booking Panel */}
        <aside className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm h-fit">
          <h2 className="text-lg font-bold text-slate-900">Reserve Tickets</h2>
          <p className="mt-1 text-xs text-slate-500">
            Final price is verified on the server upon confirmation.
          </p>

          <div className="mt-5 flex items-baseline justify-between border-b border-slate-100 pb-4">
            <span className="text-sm text-slate-500">Price per ticket</span>
            <span className="text-2xl font-extrabold text-slate-900">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          {bookingError && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700"
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{bookingError}</span>
            </div>
          )}

          <form onSubmit={handleBook} className="mt-5 space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Number of Tickets
              </label>
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-1.5">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  disabled={bookingDisabled || tickets <= 1}
                  onClick={() => handleQuantityChange(tickets - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <input
                  type="number"
                  min={1}
                  max={maxSelectable}
                  step={1}
                  aria-label="Ticket quantity"
                  disabled={started || soldOut}
                  value={tickets}
                  onChange={(e) => handleQuantityChange(parseInt(e.target.value, 10) || 1)}
                  className="w-20 bg-transparent text-center text-base font-bold text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase tickets"
                  disabled={bookingDisabled || tickets >= maxSelectable}
                  onClick={() => handleQuantityChange(tickets + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-100 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-4 space-y-2 border border-slate-100">
              <div className="flex justify-between text-sm text-slate-600">
                <span>
                  {tickets} &times; {formatCurrency(event.ticketPrice)}
                </span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-slate-900">
                <span>Total</span>
                <span data-testid="calculated-total">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={bookingDisabled}
              className="w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
            >
              {started
                ? 'Event Has Started'
                : soldOut
                  ? 'Sold Out'
                  : bookingLoading
                    ? 'Confirming Reservation...'
                    : 'Confirm Booking'}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Atomic reservation &bull; Free pre-event cancellation</span>
            </div>
          </form>
        </aside>
      </div>
    </div>
  );
}
