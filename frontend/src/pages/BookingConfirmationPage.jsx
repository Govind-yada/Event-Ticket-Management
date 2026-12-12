import { Link, useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Calendar, MapPin, Ticket, ArrowRight } from 'lucide-react';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { formatCurrency, formatDateTime } from '../utils/formatters';

export default function BookingConfirmationPage() {
  const location = useLocation();
  const shouldReduce = useReducedMotion();
  const booking = location.state?.booking;
  const event = location.state?.event;

  if (!booking) {
    return (
      <PageTransition className="max-w-lg mx-auto ep-card p-8 text-center">
        <h1 className="text-xl font-bold text-slate-900">No Recent Booking Selected</h1>
        <p className="mt-2 text-sm text-slate-500">
          View all your past and upcoming ticket reservations in My Bookings.
        </p>
        <Link
          to="/my-bookings"
          className="mt-6 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Go to My Bookings
          <ArrowRight className="h-4 w-4" />
        </Link>
      </PageTransition>
    );
  }

  return (
    <PageTransition className="max-w-2xl mx-auto">
      <div className="ep-card overflow-hidden">
        <div className="border-b border-slate-100 bg-white px-8 py-8 text-center">
          <motion.div
            initial={shouldReduce ? false : { scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-600"
          >
            <CheckCircle2 className="h-6 w-6" />
          </motion.div>
          <h1 className="mt-4 text-2xl font-bold text-slate-900">Booking Confirmed!</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Your seats have been locked. Reference ID:{' '}
            <span className="font-mono font-semibold text-slate-900">{booking.id}</span>
          </p>
        </div>

        <div className="bg-slate-50/50 p-6 sm:p-8">
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 space-y-4">
            {event && (
              <>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                    {event.category}
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 mt-0.5">{event.name}</h2>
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

            <div className="border-t border-slate-100 pt-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <Ticket className="h-4 w-4 text-slate-400" />
                <span>
                  {booking.tickets} Ticket{booking.tickets > 1 ? 's' : ''} @{' '}
                  {formatCurrency(booking.ticketPrice)}
                </span>
              </div>
              <div className="text-right">
                <span className="block text-xs text-slate-400">Total Paid</span>
                <span className="text-2xl font-bold text-slate-900 tabular-nums">
                  {formatCurrency(booking.totalPrice)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/my-bookings"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-700 transition"
            >
              View My Bookings
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/events"
              className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
            >
              Browse More Events
            </Link>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
