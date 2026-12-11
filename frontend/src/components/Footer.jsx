import { Link } from 'react-router-dom';
import { Ticket, ShieldCheck, Zap, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
                <Ticket className="h-5 w-5" />
              </div>
              <span className="font-display text-xl font-extrabold tracking-tight text-white">
                Event<span className="text-brand-400">Pulse</span>
              </span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-slate-400">
              Curated live events, technical conferences, and concerts backed by concurrency-safe
              atomic seat reservations and instant digital confirmations.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Verified Pricing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-4 w-4 text-brand-400" />
                Atomic Reservations
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-amber-400" />
                Instant Passes
              </span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Platform</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-white transition">
                  Explore Events
                </Link>
              </li>
              <li>
                <Link to="/my-bookings" className="hover:text-white transition">
                  My Bookings
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  Account Profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">Categories</h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              {['Technology', 'Music', 'Conference', 'Workshop', 'Sports', 'Comedy'].map((cat) => (
                <li key={cat}>
                  <Link
                    to={`/events?category=${encodeURIComponent(cat)}`}
                    className="hover:text-white transition"
                  >
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80 pt-6 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} EventPulse Ticketing Platform. All rights reserved.</p>
          <p>Built with TDD, Clean Architecture &amp; Framer Motion</p>
        </div>
      </div>
    </footer>
  );
}
