import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Mail,
  Shield,
  Ticket,
  Calendar,
  ArrowRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchMyBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import { AnimatedCounter, PageTransition } from '../components/ui/MotionPrimitives';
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
    <PageTransition className="max-w-5xl mx-auto space-y-8">
      {/* Welcome Banner */}
      <section className="rounded-3xl bg-gradient-to-r from-slate-900 via-brand-950 to-indigo-900 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-extrabold text-white ring-4 ring-white/15">
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold">{user?.name}</h1>
                <StatusBadge label={user?.role} />
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-indigo-200">
                <Mail className="h-4 w-4" />
                {user?.email}
              </p>
              <p className="mt-1 text-xs text-indigo-300/80">
                Member since {user?.createdAt ? formatDateTime(user.createdAt) : 'Active'}
              </p>
            </div>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-slate-900 shadow-sm hover:bg-indigo-50 transition"
          >
            <Sparkles className="h-4 w-4 text-brand-600" />
            Discover Events
          </Link>
        </div>
      </section>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
            <span>Total Bookings</span>
            <Ticket className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            <AnimatedCounter value={stats.total} />
          </p>
        </div>

        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-emerald-600">
            <span>Confirmed Passes</span>
            <Shield className="h-4 w-4" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-emerald-700">
            <AnimatedCounter value={stats.confirmed} />
          </p>
        </div>

        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-indigo-600">
            <span>Upcoming Events</span>
            <Calendar className="h-4 w-4" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            <AnimatedCounter value={stats.upcoming} />
          </p>
        </div>

        <div className="ep-card p-5">
          <div className="flex items-center justify-between text-xs font-semibold uppercase text-slate-400">
            <span>Active Ticket Value</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-slate-900">
            <AnimatedCounter value={stats.totalSpent} prefix="$" decimals={2} />
          </p>
        </div>
      </div>

      {/* Recent Activity */}
      <section className="ep-card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Recent Booking Activity</h2>
          <Link
            to="/my-bookings"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
          >
            View all bookings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3 animate-pulse">
            {[1, 2].map((n) => (
              <div key={n} className="h-16 rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
            No booking activity yet. Browse upcoming events to reserve your first tickets.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {bookings.slice(0, 5).map((bk) => (
              <div key={bk.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {bk.eventId?.name || 'Event Booking'}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {bk.tickets} ticket(s) &bull; Booked {formatDateTime(bk.bookingDate)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-slate-900 tabular-nums">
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
