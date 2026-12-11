import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { fetchAllBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import { formatCurrency, formatDateTime, extractErrorMessage } from '../utils/formatters';

export default function AdminBookingsPage() {
  const [data, setData] = useState({
    bookings: [],
    stats: { totalBookings: 0, confirmedBookings: 0, cancelledBookings: 0, totalRevenue: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllBookings({ page: 1, limit: 50 })
      .then((res) => setData(res))
      .catch((err) => setError(extractErrorMessage(err, 'Failed to load bookings overview.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Admin Console
          </Link>
          <h1 className="text-3xl font-extrabold text-slate-900">Booking Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Platform-wide ticket reservations, cancellations, and revenue summary.
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-semibold uppercase text-slate-400">Total Records</span>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">{data.stats.totalBookings}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-semibold uppercase text-emerald-600">Confirmed</span>
          <p className="mt-1 text-2xl font-extrabold text-emerald-700">
            {data.stats.confirmedBookings}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-semibold uppercase text-rose-600">Cancelled</span>
          <p className="mt-1 text-2xl font-extrabold text-rose-700">
            {data.stats.cancelledBookings}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <span className="text-xs font-semibold uppercase text-slate-400">Net Revenue</span>
          <p className="mt-1 text-2xl font-extrabold text-slate-900">
            {formatCurrency(data.stats.totalRevenue)}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading bookings...</div>
        ) : data.bookings.length === 0 ? (
          <div className="p-12 text-center text-sm text-slate-500">No bookings recorded yet.</div>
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
                {data.bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-slate-50/70">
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
                    <td className="px-5 py-4 font-semibold text-slate-800">{booking.tickets}</td>
                    <td className="px-5 py-4 font-bold text-slate-900">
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
    </div>
  );
}
