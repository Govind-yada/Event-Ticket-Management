import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  CalendarDays,
  CalendarPlus,
  BookmarkCheck,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  Ticket,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/events', label: 'Manage Events', icon: CalendarDays },
  { to: '/admin/events/new', label: 'Create Event', icon: CalendarPlus },
  { to: '/admin/bookings', label: 'Booking Overview', icon: BookmarkCheck },
];

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderNavLinks = (onNavigate) =>
    NAV_ITEMS.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
              isActive
                ? 'text-white'
                : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="admin-sidebar-pill"
                  transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                  className="absolute inset-0 -z-10 rounded-xl bg-brand-600 shadow-sm"
                />
              )}
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </>
          )}
        </NavLink>
      );
    });

  return (
    <div className="min-h-screen flex bg-surface-canvas text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-slate-950 text-white border-r border-slate-800">
        <div className="flex h-16 items-center gap-2.5 px-5 border-b border-slate-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
            <Ticket className="h-5 w-5" />
          </div>
          <div>
            <span className="font-display text-lg font-extrabold tracking-tight block leading-none">
              Event<span className="text-brand-400">Pulse</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Admin Studio
            </span>
          </div>
        </div>

        <nav aria-label="Admin sidebar" className="flex-1 space-y-1.5 px-3 py-5">
          {renderNavLinks()}
        </nav>

        <div className="border-t border-slate-800/80 p-4 space-y-3">
          <Link
            to="/events"
            className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Storefront
          </Link>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">{user?.name || 'Admin'}</p>
              <p className="inline-flex items-center gap-1 text-[10px] text-brand-300">
                <ShieldCheck className="h-3 w-3" />
                Administrator
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/15 hover:text-rose-400 transition"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        {/* Mobile Admin Header */}
        <header className="lg:hidden sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md">
          <Link to="/admin" className="flex items-center gap-2 font-display font-extrabold text-slate-900">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white">
              <Ticket className="h-4 w-4" />
            </span>
            <span>EventPulse Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
            aria-label="Open admin menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <AnimatePresence>
          {sidebarOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs lg:hidden"
            >
              <motion.aside
                initial={{ x: -280 }}
                animate={{ x: 0 }}
                exit={{ x: -280 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                onClick={(e) => e.stopPropagation()}
                className="h-full w-68 max-w-[80vw] bg-slate-950 text-white p-4 flex flex-col"
              >
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <span className="font-display text-lg font-extrabold">Admin Studio</span>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-white"
                    aria-label="Close admin menu"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="flex-1 space-y-1.5 py-4">
                  {renderNavLinks(() => setSidebarOpen(false))}
                </nav>
                <div className="border-t border-slate-800 pt-4 space-y-2">
                  <Link
                    to="/events"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Back to Storefront
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
