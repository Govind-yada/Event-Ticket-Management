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

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [event, setEvent] = useState(null);
  const [tickets, setTickets] = useState(1);
  const [ticketInput, setTicketInput] = useState('1');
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
      <div className="max-w-5xl mx-auto ep-card overflow-hidden animate-pulse">
        <div className="h-64 bg-slate-200" />
        <div className="p-8 space-y-4">
          <div className="h-6 w-28 rounded bg-slate-200" />
          <div className="h-9 w-2/3 rounded bg-slate-200" />
          <div className="h-24 w-full rounded-lg bg-slate-100" />
        </div>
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
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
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
  const bannerImg = getEventImage(event);

  const commitQuantity = (nextCount) => {
    const clamped =
      nextCount < 1
        ? 1
        : event.availableSeats > 0 && nextCount > event.availableSeats
          ? event.availableSeats
          : nextCount;
    setTickets(clamped);
    setTicketInput(String(clamped));
  };

  const handleInputChange = (e) => {
    const raw = e.target.value;
    setTicketInput(raw);
    if (raw === '') return;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= 1) {
      const capped = event.availableSeats > 0 ? Math.min(parsed, event.availableSeats) : parsed;
      setTickets(capped);
    }
  };

  const handleInputBlur = () => {
    const parsed = parseInt(ticketInput, 10);
    commitQuantity(Number.isInteger(parsed) && parsed >= 1 ? parsed : 1);
  };

  const handleBook = async (e) => {
    e.preventDefault();
    setBookingError('');

    const parsed = Number(ticketInput === '' ? tickets : ticketInput);
    if (!Number.isInteger(parsed) || parsed < 1) {
      setBookingError('Please select a whole number of tickets (at least 1).');
      return;
    }

    setBookingLoading(true);
    try {
      const result = await bookTickets(event.id, parsed);
      navigate('/bookings/confirmation', {
        state: {
          booking: result.booking,
          event: result.event || event,
        },
      });
    } catch (err) {
      setBookingError(extractErrorMessage(err, 'Unable to complete booking.'));
      fetchEventById(id)
        .then((fresh) => setEvent(fresh))
        .catch(() => {});
    } finally {
      setBookingLoading(false);
    }
  };

  return (
    <PageTransition className="max-w-5xl mx-auto space-y-6">
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Events
      </Link>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left: Event Details */}
        <div className="lg:col-span-2 overflow-hidden ep-card">
          <div className="relative h-56 sm:h-72 w-full bg-slate-900">
            <img src={bannerImg} alt={event.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6 flex flex-wrap items-center gap-2">
              <StatusBadge label={event.category} />
              <span className="rounded-md bg-slate-950/75 px-2.5 py-0.5 font-mono text-xs font-medium text-white">
                {event.eventCode}
              </span>
              {started && <StatusBadge label="Event Started" variant="cancelled" />}
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{event.name}</h1>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-xl bg-slate-50 p-4 border border-slate-200/70">
              <div className="flex items-start gap-3">
                <Calendar className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Date &amp; Time
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {formatDateTime(event.dateTime)}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Venue
                  </p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">{event.venue}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Ticket className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Availability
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
        </div>

        {/* Right: Ticket Booking Panel */}
        <aside className="ep-card p-6 h-fit lg:sticky lg:top-24">
          <h2 className="text-lg font-bold text-slate-900">Reserve Tickets</h2>
          <p className="mt-1 text-xs text-slate-500">
            Final price is verified on the server upon confirmation.
          </p>

          <div className="mt-5 flex items-baseline justify-between border-b border-slate-100 pb-4">
            <span className="text-sm text-slate-500">Price per ticket</span>
            <span className="text-2xl font-bold text-slate-900 tabular-nums">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          <AlertBanner message={bookingError} className="mt-4 text-xs" />

          <form onSubmit={handleBook} className="mt-5 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Number of Tickets
              </label>
              <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-1">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  disabled={bookingDisabled || tickets <= 1}
                  onClick={() => commitQuantity(tickets - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-slate-700 shadow-xs hover:bg-slate-100 disabled:opacity-40 transition"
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
                  value={ticketInput}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                  className="w-20 bg-transparent text-center text-base font-bold text-slate-900 tabular-nums focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Increase tickets"
                  disabled={bookingDisabled || tickets >= maxSelectable}
                  onClick={() => commitQuantity(tickets + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-slate-700 shadow-xs hover:bg-slate-100 disabled:opacity-40 transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 space-y-2 border border-slate-200/70">
              <div className="flex justify-between text-sm text-slate-600 tabular-nums">
                <span>
                  {tickets} &times; {formatCurrency(event.ticketPrice)}
                </span>
                <span>{formatCurrency(totalAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900 tabular-nums">
                <span>Total</span>
                <span data-testid="calculated-total">{formatCurrency(totalAmount)}</span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={started || soldOut}
              loading={bookingLoading}
              className="w-full"
            >
              {started
                ? 'Event Has Started'
                : soldOut
                  ? 'Sold Out'
                  : bookingLoading
                    ? 'Confirming Reservation...'
                    : 'Confirm Booking'}
            </Button>

            <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Atomic reservation &bull; Free pre-event cancellation</span>
            </div>
          </form>
        </aside>
      </div>
    </PageTransition>
  );
}
