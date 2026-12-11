import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, CalendarDays, ShieldCheck, Zap } from 'lucide-react';
import { fetchEvents } from '../services/eventService';
import EventCard from '../components/EventCard';
import SkeletonCard from '../components/SkeletonCard';
import { extractErrorMessage } from '../utils/formatters';

const FEATURED_CATEGORIES = ['Technology', 'Music', 'Conference', 'Workshop', 'Sports', 'Comedy'];

export default function HomePage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchEvents({ page: 1, limit: 6 })
      .then((data) => {
        if (active) setEvents(data.events || []);
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Unable to load upcoming events.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-brand-900 to-indigo-900 px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-indigo-200 backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" />
            Real-time seat inventory &amp; instant confirmation
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-5xl leading-tight">
            Reserve your seat at unforgettable live experiences.
          </h1>
          <p className="mt-4 text-base text-indigo-100/90 sm:text-lg">
            Browse curated conferences, concerts, and workshops with transparent pricing, atomic
            seat reservations, and flexible pre-event cancellations.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/events"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-sm hover:bg-indigo-50 transition"
            >
              Explore All Events
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/my-bookings"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition"
            >
              View My Bookings
            </Link>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/15 pt-8 sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Zap className="h-5 w-5 text-indigo-300 shrink-0" />
            <span className="text-sm text-indigo-100">Concurrency-safe instant seat locking</span>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-indigo-300 shrink-0" />
            <span className="text-sm text-indigo-100">Verified server-side ticket pricing</span>
          </div>
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-indigo-300 shrink-0" />
            <span className="text-sm text-indigo-100">Self-service cancellation before start</span>
          </div>
        </div>
      </section>

      {/* Quick Category Pills */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">Browse by Category</h2>
          <Link to="/events" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            View full catalog &rarr;
          </Link>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {FEATURED_CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/events?category=${encodeURIComponent(category)}`}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700 transition"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Upcoming Events */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Upcoming Highlights</h2>
            <p className="text-sm text-slate-500 mt-1">
              Soonest upcoming events with live seat counts.
            </p>
          </div>
          <Link
            to="/events"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            All Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : events.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <CalendarDays className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-slate-900">No upcoming events yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon as organizers publish new experiences.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
