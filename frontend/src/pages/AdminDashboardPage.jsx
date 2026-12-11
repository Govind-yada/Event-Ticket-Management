import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarPlus,
  CalendarDays,
  Ticket,
  DollarSign,
  Users,
  ArrowRight,
  ListChecks,
} from 'lucide-react';
import { fetchEvents } from '../services/eventService';
import { fetchAllBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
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
    Promise.all([fetchEvents({ page: 1, limit: 5, includePast: true }), fetchAllBookings({ limit: 5 })])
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

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Admin Console</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage events, seat allocations, and platform-wide ticket bookings.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/admin/events"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ListChecks className="h-4 w-4" />
            Manage Events
          </Link>
          <Link
            to="/admin/events/new"
            className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
          >
            <CalendarPlus className="h-4 w-4" />
            Create Event
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Total Events</span>
            <CalendarDays className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : eventsData.pagination?.total ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Confirmed Bookings</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : stats.confirmedBookings ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Tickets Sold</span>
            <Ticket className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : stats.totalTicketsSold ?? 0}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
            <span>Confirmed Revenue</span>
            <DollarSign className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            {loading ? '...' : formatCurrency(stats.totalRevenue ?? 0)}
          </p>
        </div>
      </div>

      {/* Quick Sections */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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
              eventsData.events.map((ev) => (
                <div key={ev.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">{ev.name}</p>
                    <p className="text-xs text-slate-500">
                      {ev.eventCode} &bull; {formatDateTime(ev.dateTime)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-bold text-slate-900">
                      {ev.availableSeats} seats
                    </span>
                    <div className="mt-1">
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

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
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
                <div key={bk.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {bk.eventId?.name || 'Event'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {bk.userId?.name || 'User'} &bull; {bk.tickets} ticket(s)
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-bold text-slate-900">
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
    </div>
  );
}
