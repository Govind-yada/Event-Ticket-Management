import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  CalendarDays,
  ShieldCheck,
  Zap,
  Search,
  MapPin,
  Cpu,
  Music,
  Mic2,
  Wrench,
  Trophy,
  Smile,
  Flame,
  CheckCircle2,
  Star,
  Mail,
  Ticket,
} from 'lucide-react';
import { fetchEvents } from '../services/eventService';
import { fetchMyBookings } from '../services/bookingService';
import { useAuth } from '../hooks/useAuth';
import EventCard from '../components/EventCard';
import SkeletonCard from '../components/SkeletonCard';
import AlertBanner from '../components/ui/AlertBanner';
import Button from '../components/ui/Button';
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/ui/MotionPrimitives';
import { extractErrorMessage, formatDateTime } from '../utils/formatters';

const CATEGORIES = [
  { name: 'Technology', icon: Cpu, desc: 'Summits, AI & Cloud', tone: 'bg-indigo-50 text-indigo-600' },
  { name: 'Music', icon: Music, desc: 'Concerts & Symphonies', tone: 'bg-violet-50 text-violet-600' },
  { name: 'Conference', icon: Mic2, desc: 'Keynotes & Craftsmanship', tone: 'bg-sky-50 text-sky-600' },
  { name: 'Workshop', icon: Wrench, desc: 'Hands-on Engineering Labs', tone: 'bg-amber-50 text-amber-600' },
  { name: 'Sports', icon: Trophy, desc: 'Finals & Live Arenas', tone: 'bg-emerald-50 text-emerald-600' },
  { name: 'Comedy', icon: Smile, desc: 'Stand-up & Theater Nights', tone: 'bg-rose-50 text-rose-600' },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Discover Curated Events',
    desc: 'Search by keyword, venue, category, date range, or price ceiling with instant results.',
  },
  {
    step: '02',
    title: 'Lock Seats Atomically',
    desc: 'Select your quantity, review server-verified pricing, and reserve seats without overbooking risk.',
  },
  {
    step: '03',
    title: 'Attend or Cancel Anytime',
    desc: 'Access digital receipts in My Bookings and cancel anytime before start for instant seat release.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'Booking seats for our engineering team took less than 20 seconds. Knowing pricing and inventory are verified live gives total peace of mind.',
    author: 'Maya Lin',
    role: 'VP Engineering, Horizon Labs',
  },
  {
    quote:
      'The cleanest event discovery interface I have used. Filtering by venue and date range made planning my weekend effortless.',
    author: 'David Okafor',
    role: 'Product Designer',
  },
  {
    quote:
      'When my travel shifted, cancelling my tickets and getting instant confirmation took one click—no support tickets needed.',
    author: 'Elena Rostova',
    role: 'Conference Speaker',
  },
];

export default function HomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const shouldReduce = useReducedMotion();

  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [heroSearch, setHeroSearch] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchEvents({ page: 1, limit: 6 }),
      Promise.resolve(fetchMyBookings()).catch(() => []),
    ])
      .then(([evData, myBookings]) => {
        if (active) {
          setEvents(evData.events || []);
          setBookings(Array.isArray(myBookings) ? myBookings : []);
        }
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

  const featuredEvents = useMemo(() => events.slice(0, 3), [events]);
  const trendingEvents = useMemo(() => events.slice(0, 4), [events]);
  const popularVenues = useMemo(() => {
    const map = new Map();
    events.forEach((ev) => {
      if (ev.venue) {
        map.set(ev.venue, (map.get(ev.venue) || 0) + 1);
      }
    });
    const derived = Array.from(map.entries()).map(([name, count]) => ({ name, count }));
    if (derived.length > 0) return derived.slice(0, 4);
    return [
      { name: 'Moscone West Convention Center', count: 1 },
      { name: 'Symphony Hall Grand Auditorium', count: 1 },
      { name: 'TechHub Innovation Arena', count: 1 },
      { name: 'Olympic Indoor Stadium', count: 1 },
    ];
  }, [events]);

  const confirmedBookings = useMemo(
    () => bookings.filter((b) => b.status === 'confirmed'),
    [bookings]
  );

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const query = heroSearch.trim();
    navigate(query ? `/events?q=${encodeURIComponent(query)}` : '/events');
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) return;
    setNewsletterStatus(`Subscribed ${newsletterEmail.trim()} to weekly event drops.`);
    setNewsletterEmail('');
  };

  return (
    <PageTransition className="space-y-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl">
        <img
          src="/images/hero-events.jpg"
          alt="Live concert and conference arena"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-slate-950/95 via-brand-950/85 to-indigo-900/75" />

        <div className="relative z-10 grid grid-cols-1 gap-10 px-6 py-12 sm:px-12 sm:py-16 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <motion.div
              initial={shouldReduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-200 backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Welcome back{user?.name ? `, ${user.name}` : ''} &bull; Live Seat Inventory</span>
            </motion.div>

            <motion.h1
              initial={shouldReduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-[3.25rem] leading-[1.08]"
            >
              Unforgettable live events, reserved with confidence.
            </motion.h1>

            <motion.p
              initial={shouldReduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="mt-4 max-w-2xl text-base text-indigo-100/85 sm:text-lg leading-relaxed"
            >
              Discover curated summits, concerts, workshops, and championships with real-time seat
              locks, transparent pricing, and effortless cancellations.
            </motion.p>

            {/* Prominent Search Bar */}
            <motion.form
              onSubmit={handleHeroSearch}
              initial={shouldReduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-2xl rounded-2xl border border-white/15 bg-white/10 p-2 backdrop-blur-md"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-200" />
                <input
                  type="text"
                  aria-label="Hero event search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search summits, concerts, venues..."
                  className="w-full rounded-xl bg-white/95 pl-10 pr-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-400"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Button>
            </motion.form>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-200 hover:text-white transition"
              >
                Discover All Upcoming Events
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="text-white/25">|</span>
              <Link
                to="/my-bookings"
                className="inline-flex items-center gap-1.5 font-semibold text-indigo-200 hover:text-white transition"
              >
                View My Bookings ({confirmedBookings.length} active)
              </Link>
            </div>
          </div>

          {/* Floating Personal Snapshot & Live Stats */}
          <motion.div
            initial={shouldReduce ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.22 }}
            className="lg:col-span-4 space-y-3"
          >
            <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-indigo-200">
                <span>Your Ticket Snapshot</span>
                <Ticket className="h-4 w-4 text-amber-300" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 p-3">
                  <span className="block text-xs text-indigo-200">Active Passes</span>
                  <span className="mt-1 block text-2xl font-extrabold tabular-nums">
                    {confirmedBookings.length}
                  </span>
                </div>
                <div className="rounded-xl bg-white/10 p-3">
                  <span className="block text-xs text-indigo-200">Total Bookings</span>
                  <span className="mt-1 block text-2xl font-extrabold tabular-nums">
                    {bookings.length}
                  </span>
                </div>
              </div>
              {confirmedBookings[0]?.eventId && (
                <div className="mt-3 rounded-xl border border-white/10 bg-slate-950/40 p-3 text-xs">
                  <span className="text-indigo-300 font-semibold">Next Event:</span>
                  <p className="font-bold text-white truncate mt-0.5">
                    {confirmedBookings[0].eventId.name}
                  </p>
                  <p className="text-indigo-200/80 mt-0.5">
                    {formatDateTime(confirmedBookings[0].eventId.dateTime)}
                  </p>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Events & Upcoming Highlights */}
      <RevealSection>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Handpicked Spotlight
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Upcoming Highlights
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Featured experiences with live seat availability.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            Browse All Events
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <AlertBanner message={error} className="mb-6" />

        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <SkeletonCard key={n} />
            ))}
          </div>
        ) : featuredEvents.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <CalendarDays className="mx-auto h-10 w-10 text-slate-400" />
            <h3 className="mt-3 text-base font-bold text-slate-900">No upcoming events yet</h3>
            <p className="mt-1 text-sm text-slate-500">
              Check back soon as organizers publish new experiences.
            </p>
          </div>
        ) : (
          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredEvents.map((event, idx) => (
              <StaggerItem key={event.id}>
                <EventCard event={event} featured={idx === 0} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        )}
      </RevealSection>

      {/* Explore Categories */}
      <RevealSection>
        <div className="flex items-center justify-between mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              Curated Tracks
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Explore Categories</h2>
          </div>
          <Link to="/events" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            Full catalog &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover hover:border-brand-200"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${cat.tone} transition-transform group-hover:scale-110`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-slate-900 group-hover:text-brand-600">
                  {cat.name}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">{cat.desc}</p>
              </Link>
            );
          })}
        </div>
      </RevealSection>

      {/* Trending This Week + Popular Venues */}
      <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-amber-500" />
              <h2 className="text-xl font-extrabold text-slate-900">Trending This Week</h2>
            </div>
            <Link to="/events" className="text-xs font-semibold text-brand-600 hover:underline">
              See all
            </Link>
          </div>

          {trendingEvents.length === 0 ? (
            <p className="text-sm text-slate-500 py-6">New trending events will appear here soon.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {trendingEvents.map((ev) => (
                <Link
                  key={ev.id}
                  to={`/events/${ev.id}`}
                  className="flex items-center justify-between gap-4 py-3.5 group hover:bg-slate-50/70 -mx-2 px-2 rounded-xl transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 group-hover:text-brand-600 truncate">
                      {ev.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {ev.venue} &bull; {formatDateTime(ev.dateTime)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-sm font-extrabold text-slate-900">
                      ${Number(ev.ticketPrice).toFixed(2)}
                    </span>
                    <span className="text-xs font-medium text-emerald-600">
                      {ev.availableSeats} left
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
          <div className="flex items-center gap-2 mb-5">
            <MapPin className="h-5 w-5 text-brand-600" />
            <h2 className="text-xl font-extrabold text-slate-900">Popular Venues</h2>
          </div>
          <div className="space-y-3">
            {popularVenues.map((venue) => (
              <Link
                key={venue.name}
                to={`/events?venue=${encodeURIComponent(venue.name)}`}
                className="flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/80 p-4 hover:border-brand-200 hover:bg-brand-50/40 transition"
              >
                <div>
                  <p className="text-sm font-bold text-slate-900">{venue.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {venue.count} upcoming event{venue.count > 1 ? 's' : ''}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* More Upcoming Events */}
      {events.length > 3 && (
        <RevealSection>
          <h2 className="text-2xl font-extrabold text-slate-900 mb-6">More Upcoming Events</h2>
          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.slice(3, 6).map((event) => (
              <StaggerItem key={event.id}>
                <EventCard event={event} />
              </StaggerItem>
            ))}
          </StaggerGrid>
        </RevealSection>
      )}

      {/* Why Choose Us & How It Works */}
      <RevealSection className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Why Choose EventPulse
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            Engineered for reliability at peak demand
          </h2>
          <div className="mt-6 space-y-5">
            {[
              {
                icon: Zap,
                title: 'Concurrency-Safe Seat Locking',
                desc: 'Atomic database updates guarantee no double-booking even during high-traffic drops.',
              },
              {
                icon: ShieldCheck,
                title: 'Server-Verified Pricing',
                desc: 'Every total is computed and validated server-side for complete transparency.',
              },
              {
                icon: CheckCircle2,
                title: 'Hassle-Free Cancellations',
                desc: 'Cancel confirmed bookings anytime prior to event start and release seats instantly.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            How It Works
          </span>
          <h2 className="mt-1 text-2xl font-extrabold text-slate-900">
            From discovery to entry in three steps
          </h2>
          <div className="mt-6 space-y-5">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 font-display text-sm font-extrabold text-white">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Testimonials */}
      <RevealSection>
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Trusted by Attendees &amp; Organizers
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-slate-900">
            Loved by teams and live-event enthusiasts
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div
              key={item.author}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card"
            >
              <div>
                <div className="flex gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="mt-6 border-t border-slate-100 pt-4">
                <p className="text-sm font-bold text-slate-900">{item.author}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* Newsletter Subscription */}
      <RevealSection>
        <div className="rounded-3xl bg-gradient-to-r from-brand-600 via-indigo-600 to-violet-700 px-6 py-10 text-white shadow-lg sm:px-12">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold">Never miss a headline drop</h2>
              <p className="mt-1.5 text-sm text-indigo-100">
                Get curated weekly alerts for newly released seats, conferences, and concerts.
              </p>
            </div>
            <div className="w-full max-w-md space-y-2">
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2.5">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    aria-label="Newsletter email"
                    placeholder="you@company.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="w-full rounded-xl bg-white pl-10 pr-4 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-white/60"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-900 transition shrink-0"
                >
                  Subscribe
                </button>
              </form>
              {newsletterStatus && (
                <p className="text-xs font-medium text-emerald-200">{newsletterStatus}</p>
              )}
            </div>
          </div>
        </div>
      </RevealSection>
    </PageTransition>
  );
}
