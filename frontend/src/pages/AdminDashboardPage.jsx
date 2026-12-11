import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  CalendarDays,
  Ticket,
  DollarSign,
  Users,
  ArrowRight,
  ListChecks,
  Armchair,
} from 'lucide-react';
import { fetchEvents } from '../services/eventService';
import { fetchAllBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/ui/AlertBanner';
import { AnimatedCounter, PageTransition } from '../components/ui/MotionPrimitives';
import { formatCurrency, formatDateTime, extractErrorMessage } from '../utils/formatters';

export default function AdminDashboardPage() {
  const [eventsData, setEventsData] = useState({ events: [], pagination: { total: 0 } });
  const [bookingsData, setBookingsData] = useState({
    bookings: [],
    stats: { totalBookings: 0, confirmedBookings: 0, totalRevenue: 0, totalTicketsSold: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchEvents({ page: 1, limit: 50, includePast: true }),
      fetchAllBookings({ limit: 5 }),
    ])
      .then(([ev, bk]) => {
        if (active) {
          setEventsData(ev);
          setBookingsData(bk);
        }
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Failed to load admin metrics.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = bookingsData.stats || {};
  const availableSeatsTotal = useMemo(
    () => (eventsData.events || []).reduce((sum, ev) => sum + Number(ev.availableSeats || 0), 0),
    [eventsData.events]
  );

  return (
    <PageTransition className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Operations Overview
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage events, seat allocations, and platform-wide ticket bookings.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <ListChecks className="h-4 w-4" />
            Manage Events
          </Link>
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 transition"
          >
            <CalendarPlus className="h-4 w-4" />
            Create Event
          </Link>
        </div>
      </div>

      <AlertBanner message={error} />

      {/* KPI Cards with Animated Counters */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Total Events</span>
            <CalendarDays className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : <AnimatedCounter value={eventsData.pagination?.total ?? 0} />}
          </p>
        </div>

        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Total Bookings</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : <AnimatedCounter value={stats.totalBookings ?? 0} />}
          </p>
        </div>

        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Available Seats</span>
            <Armchair className="h-4 w-4 text-sky-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : <AnimatedCounter value={availableSeatsTotal} />}
          </p>
        </div>

        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Tickets Sold</span>
            <Ticket className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : <AnimatedCounter value={stats.totalTicketsSold ?? 0} />}
          </p>
        </div>

        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Revenue</span>
            <DollarSign className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? (
              '...'
            ) : (
              <AnimatedCounter value={stats.totalRevenue ?? 0} prefix="$" decimals={2} />
            )}
          </p>
        </div>
      </div>

      {/* Quick Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="ep-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Events</h2>
            <Link
              to="/admin/events"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Manage all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(eventsData.events || []).length === 0 ? (
              <p className="py-6 text-sm text-slate-500">No events created yet.</p>
            ) : (
              eventsData.events.slice(0, 5).map((ev) => (
                <div
                  key={ev.id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{ev.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {ev.eventCode} &bull; {formatDateTime(ev.dateTime)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {ev.availableSeats} seats
                    </span>
                    <div className="mt-0.5">
                      <Link
                        to={`/admin/events/${ev.id}/add-seats`}
                        className="text-xs font-semibold text-brand-600 hover:underline"
                      >
                        + Add Seats
                      </Link>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="ep-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Latest Bookings</h2>
            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
            >
              Booking overview
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(bookingsData.bookings || []).length === 0 ? (
              <p className="py-6 text-sm text-slate-500">No bookings recorded yet.</p>
            ) : (
              bookingsData.bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {bk.eventId?.name || 'Event'}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {bk.userId?.name || 'User'} &bull; {bk.tickets} ticket(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="text-sm font-bold text-slate-900 tabular-nums">
                      {formatCurrency(bk.totalPrice)}
                    </span>
                    <StatusBadge label={bk.status} />
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}
