import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Calendar, MapPin, Ticket, ArrowRight } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function BookingConfirmationPage() {
  const location = useLocation();
  const booking = location.state?.booking;
  const event = location.state?.event;

  if (!booking) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">No Recent Booking Selected</h1>
        <p className="mt-2 text-sm text-slate-500">
          View all your past and upcoming ticket reservations in My Bookings.
        </p>
        <Link
          to="/my-bookings"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Go to My Bookings
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Booking Confirmed!</h1>
          <p className="mt-1 text-sm text-slate-500">
            Your seats have been reserved. Reference ID:{' '}
            <span className="font-mono font-semibold text-slate-700">{booking.id}</span>
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 space-y-4">
          {event && (
            <>
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                  {event.category}
                </span>
                <h2 className="text-xl font-bold text-slate-900 mt-0.5">{event.name}</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  <span>{formatDateTime(event.dateTime)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-slate-400" />
                  <span>{event.venue}</span>
                </div>
              </div>
            </>
          )}

          <div className="border-t border-slate-200 pt-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Ticket className="h-4 w-4 text-brand-600" />
              <span>
                {booking.tickets} Ticket{booking.tickets > 1 ? 's' : ''} @{' '}
                {formatCurrency(booking.ticketPrice)}
              </span>
            </div>
            <div className="text-right">
              <span className="block text-xs text-slate-400">Total Paid</span>
              <span className="text-2xl font-extrabold text-slate-900">
                {formatCurrency(booking.totalPrice)}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            to="/my-bookings"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white hover:bg-brand-700 transition"
          >
            View My Bookings
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/events"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Browse More Events
          </Link>
        </div>
      </div>
    </div>
  );
}
