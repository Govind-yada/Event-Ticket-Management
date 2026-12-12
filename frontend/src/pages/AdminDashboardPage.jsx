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
import StatCard from '../components/ui/StatCard';
import { PageTransition } from '../components/ui/MotionPrimitives';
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
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Operations Overview
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage events, seat allocations, and platform-wide ticket bookings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <ListChecks className="h-4 w-4" />
            Manage Events
          </Link>
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-brand-700 transition"
          >
            <CalendarPlus className="h-4 w-4" />
            Create Event
          </Link>
        </div>
      </div>

      <AlertBanner message={error} />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Total Events" value={eventsData.pagination?.total ?? 0} icon={CalendarDays} tone="text-brand-600" loading={loading} />
        <StatCard label="Total Bookings" value={stats.totalBookings ?? 0} icon={Users} tone="text-emerald-600" loading={loading} />
        <StatCard label="Available Seats" value={availableSeatsTotal} icon={Armchair} tone="text-sky-600" loading={loading} />
        <StatCard label="Tickets Sold" value={stats.totalTicketsSold ?? 0} icon={Ticket} tone="text-indigo-600" loading={loading} />
        <StatCard label="Revenue" value={stats.totalRevenue ?? 0} prefix="$" decimals={2} icon={DollarSign} tone="text-amber-600" loading={loading} />
      </div>

      {/* Quick Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="ep-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900">Recent Events</h2>
            <Link
              to="/admin/events"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Manage all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(eventsData.events || []).length === 0 ? (
              <p className="py-6 text-sm text-slate-500">No events created yet.</p>
            ) : (
              eventsData.events.slice(0, 5).map((ev) => (
                <div
                  key={ev.id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{ev.name}</p>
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
                        className="text-xs font-medium text-brand-600 hover:underline"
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
            <h2 className="text-base font-bold text-slate-900">Latest Bookings</h2>
            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Booking overview
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {(bookingsData.bookings || []).length === 0 ? (
              <p className="py-6 text-sm text-slate-500">No bookings recorded yet.</p>
            ) : (
              bookingsData.bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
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
