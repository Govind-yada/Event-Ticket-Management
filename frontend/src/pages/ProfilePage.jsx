import { useEffect, useState } from 'react';
import { User, Mail, Shield, Ticket, Calendar } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { fetchMyBookings } from '../services/bookingService';
import StatusBadge from '../components/StatusBadge';
import { formatDateTime } from '../utils/formatters';

export default function ProfilePage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, confirmed: 0, cancelled: 0 });

  useEffect(() => {
    fetchMyBookings()
      .then((bookings) => {
        setStats({
          total: bookings.length,
          confirmed: bookings.filter((b) => b.status === 'confirmed').length,
          cancelled: bookings.filter((b) => b.status === 'cancelled').length,
        });
      })
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-3xl font-extrabold text-slate-900">Account Profile</h1>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-600 text-2xl font-extrabold text-white">
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
              <StatusBadge label={user?.role} />
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
              <Mail className="h-4 w-4" />
              {user?.email}
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3 border-t border-slate-100 pt-6">
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
              <Ticket className="h-4 w-4 text-brand-600" />
              Total Bookings
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-900">{stats.total}</p>
          </div>
          <div className="rounded-2xl bg-emerald-50/60 p-4 border border-emerald-100">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-emerald-700">
              <Shield className="h-4 w-4" />
              Active Confirmed
            </div>
            <p className="mt-2 text-2xl font-extrabold text-emerald-700">{stats.confirmed}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 border border-slate-100">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase text-slate-400">
              <Calendar className="h-4 w-4 text-slate-500" />
              Member Since
            </div>
            <p className="mt-2 text-sm font-bold text-slate-800">
              {user?.createdAt ? formatDateTime(user.createdAt) : 'Active'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 flex items-center gap-3 text-sm text-slate-600">
        <User className="h-5 w-5 text-brand-600 shrink-0" />
        <span>
          Your account is secured with bcrypt password hashing and stateless JWT authentication.
        </span>
      </div>
    </div>
  );
}
