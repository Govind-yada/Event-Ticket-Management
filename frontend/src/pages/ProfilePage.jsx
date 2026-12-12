import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Shield, Ticket, Calendar, ArrowRight, Clock, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchMyBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/ui/StatCard';
import EmptyState from '../components/ui/EmptyState';
import { PageTransition } from '../components/ui/MotionPrimitives';
import { formatCurrency, formatDateTime, isEventStarted } from '../utils/formatters';

export default function ProfilePage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyBookings()
      .then((data) => setBookings(data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    const confirmed = bookings.filter((b) => b.status === 'confirmed');
    const upcoming = confirmed.filter(
      (b) => b.eventId?.dateTime && !isEventStarted(b.eventId.dateTime)
    );
    const totalSpent = confirmed.reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
    return {
      total: bookings.length,
      confirmed: confirmed.length,
      upcoming: upcoming.length,
      totalSpent,
    };
  }, [bookings]);

  return (
    <PageTransition className="max-w-5xl mx-auto space-y-6">
      {/* Clean Workspace Header Card */}
      <section className="ep-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xl font-bold text-white">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold text-slate-900">{user?.name}</h1>
                <StatusBadge label={user?.role} />
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                {user?.email}
              </p>
              <p className="mt-0.5 text-xs text-slate-400">
                Member since {user?.createdAt ? formatDateTime(user.createdAt) : 'Active'}
              </p>
            </div>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-brand-700 transition"
          >
            <Sparkles className="h-4 w-4" />
            Discover Events
          </Link>
        </div>
      </section>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Bookings" value={stats.total} icon={Ticket} tone="text-slate-500" loading={loading} />
        <StatCard label="Confirmed Passes" value={stats.confirmed} icon={Shield} tone="text-emerald-600" loading={loading} />
        <StatCard label="Upcoming Events" value={stats.upcoming} icon={Calendar} tone="text-brand-600" loading={loading} />
        <StatCard
          label="Active Ticket Value"
          value={stats.totalSpent}
          prefix="$"
          decimals={2}
          icon={Clock}
          tone="text-amber-600"
          loading={loading}
        />
      </div>

      {/* Recent Activity */}
      <section className="ep-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Recent Booking Activity</h2>
          <Link
            to="/my-bookings"
            className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all bookings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((n) => (
              <div key={n} className="h-14 rounded-lg bg-slate-100" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Ticket}
            title="No booking activity yet"
            description="Browse upcoming events to reserve your first tickets."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {bookings.slice(0, 5).map((bk) => (
              <div key={bk.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {bk.eventId?.name || 'Event Booking'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {bk.tickets} ticket(s) &bull; Booked {formatDateTime(bk.bookingDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-slate-900 tabular-nums">
                    {formatCurrency(bk.totalPrice)}
                  </span>
                  <StatusBadge label={bk.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </PageTransition>
  );
}
