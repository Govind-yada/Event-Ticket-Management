import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, Ticket, CheckCircle2, XCircle, DollarSign, ListChecks } from 'lucide-react';
import { fetchAllBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import AlertBanner from '../components/ui/AlertBanner';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { formatCurrency, formatDateTime, extractErrorMessage } from '../utils/formatters';

export default function AdminBookingsPage() {
  const [data, setData] = useState({
    bookings: [],
    stats: { totalBookings: 0, confirmedBookings: 0, cancelledBookings: 0, totalRevenue: 0 },
  });
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllBookings({ page: 1, limit: 50 })
      .then((res) => setData(res))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load bookings overview.')))
      .finally(() => setLoading(false));
  }, []);

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data.bookings || []).filter((bk) => {
      if (statusFilter !== 'all' && bk.status !== statusFilter) return false;
      if (!q) return true;
      return (
        (bk.userId?.name || '').toLowerCase().includes(q) ||
        (bk.userId?.email || '').toLowerCase().includes(q) ||
        (bk.eventId?.name || '').toLowerCase().includes(q) ||
        (bk.eventId?.eventCode || '').toLowerCase().includes(q)
      );
    });
  }, [data.bookings, query, statusFilter]);

  return (
    <PageTransition className="space-y-6">
      <div>
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Admin Console
        </Link>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Booking Overview</h1>
        <p className="mt-1 text-sm text-slate-500">
          Platform-wide ticket reservations, cancellations, and revenue summary.
        </p>
      </div>

      <AlertBanner message={error} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard label="Total Records" value={data.stats.totalBookings} icon={ListChecks} tone="text-slate-500" loading={loading} />
        <StatCard label="Confirmed" value={data.stats.confirmedBookings} icon={CheckCircle2} tone="text-emerald-600" loading={loading} />
        <StatCard label="Cancelled" value={data.stats.cancelledBookings} icon={XCircle} tone="text-rose-600" loading={loading} />
        <StatCard label="Net Revenue" value={data.stats.totalRevenue} prefix="$" decimals={2} icon={DollarSign} tone="text-amber-600" loading={loading} />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative max-w-sm w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Filter bookings"
            placeholder="Filter by customer, email, or event..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="ep-input pl-10"
          />
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-1 w-fit">
          {['all', 'confirmed', 'cancelled'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize transition ${
                statusFilter === status
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden ep-card">
        {loading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Ticket}
              title="No matching bookings"
              description="Bookings matching your search or status filter will appear here."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Event</th>
                  <th className="px-5 py-3.5">Tickets</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Booked At</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">
                        {booking.userId?.name || 'User'}
                      </div>
                      <div className="text-xs text-slate-400">{booking.userId?.email}</div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-semibold text-slate-900">
                        {booking.eventId?.name || 'Event'}
                      </div>
                      <div className="font-mono text-xs text-slate-400">
                        {booking.eventId?.eventCode}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-800 tabular-nums">
                      {booking.tickets}
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900 tabular-nums">
                      {formatCurrency(booking.totalPrice)}
                    </td>
                    <td className="px-5 py-4 text-slate-500">
                      {formatDateTime(booking.bookingDate)}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge label={booking.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PageTransition>
  );
}
