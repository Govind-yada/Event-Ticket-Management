import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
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
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import {
  PageTransition,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../components/ui/MotionPrimitives';
import { extractErrorMessage, formatDateTime } from '../utils/formatters';

const CATEGORIES = [
  { name: 'Technology', icon: Cpu, desc: 'Summits, AI & Cloud' },
  { name: 'Music', icon: Music, desc: 'Concerts & Symphonies' },
  { name: 'Conference', icon: Mic2, desc: 'Keynotes & Craftsmanship' },
  { name: 'Workshop', icon: Wrench, desc: 'Hands-on Engineering Labs' },
  { name: 'Sports', icon: Trophy, desc: 'Finals & Live Arenas' },
  { name: 'Comedy', icon: Smile, desc: 'Stand-up & Theater Nights' },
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
    <PageTransition className="space-y-14">
      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-white">
        <img
          src="/images/hero-events.jpg"
          alt="Live concert and conference arena"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-slate-950/70" />

        <div className="relative z-10 grid grid-cols-1 gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300">
              Welcome back{user?.name ? `, ${user.name}` : ''} &bull; Live Seat Inventory
            </p>

            <motion.h1
              initial={shouldReduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="mt-3 font-display text-3xl font-bold tracking-tight sm:text-5xl leading-[1.1]"
            >
              Unforgettable live events, reserved with confidence.
            </motion.h1>

            <p className="mt-4 max-w-2xl text-base text-slate-300 leading-relaxed">
              Discover curated summits, concerts, workshops, and championships with real-time seat
              locks, transparent pricing, and effortless cancellations.
            </p>

            {/* Clean Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-7 flex flex-col sm:flex-row gap-2.5 max-w-2xl"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  aria-label="Hero event search"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search summits, concerts, venues..."
                  className="w-full rounded-xl border border-slate-700 bg-white pl-10 pr-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                />
              </div>
              <Button type="submit" size="lg" className="shrink-0">
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 font-medium text-white hover:text-indigo-200 transition"
              >
                Discover All Upcoming Events
                <ArrowRight className="h-4 w-4" />
              </Link>
              <span className="hidden sm:inline text-slate-700">|</span>
              <Link
                to="/my-bookings"
                className="font-medium text-slate-300 hover:text-white transition"
              >
                My Bookings ({confirmedBookings.length} active)
              </Link>
            </div>
          </div>

          {/* Crisp Solid-Surface Ticket Snapshot */}
          <div className="lg:col-span-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/95 p-5">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-400">
                <span>Your Ticket Snapshot</span>
                <Ticket className="h-4 w-4 text-brand-400" />
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <span className="block text-xs text-slate-400">Active Passes</span>
                  <span className="mt-1 block text-2xl font-bold tabular-nums text-white">
                    {confirmedBookings.length}
                  </span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
                  <span className="block text-xs text-slate-400">Total Bookings</span>
                  <span className="mt-1 block text-2xl font-bold tabular-nums text-white">
                    {bookings.length}
                  </span>
                </div>
              </div>
              {confirmedBookings[0]?.eventId && (
                <div className="mt-3 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
                  <span className="text-brand-300 font-semibold">Next Event</span>
                  <p className="font-semibold text-white truncate mt-0.5">
                    {confirmedBookings[0].eventId.name}
                  </p>
                  <p className="text-slate-400 mt-0.5">
                    {formatDateTime(confirmedBookings[0].eventId.dateTime)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events & Upcoming Highlights */}
      <RevealSection>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Handpicked Spotlight
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">Upcoming Highlights</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Featured experiences with live seat availability.
            </p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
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
          <EmptyState
            icon={CalendarDays}
            title="No upcoming events yet"
            description="Check back soon as organizers publish new experiences."
          />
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
        <div className="flex items-center justify-between mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
              Curated Tracks
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
              Explore Categories
            </h2>
          </div>
          <Link to="/events" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Full catalog &rarr;
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            return (
              <Link
                key={cat.name}
                to={`/events?category=${encodeURIComponent(cat.name)}`}
                className="group ep-card p-4 transition-all duration-150 hover:border-slate-300 hover:shadow-card-hover"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 group-hover:border-brand-200 group-hover:bg-brand-50 group-hover:text-brand-600 transition-colors">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-900">{cat.name}</h3>
                <p className="mt-0.5 text-xs text-slate-500">{cat.desc}</p>
              </Link>
            );
          })}
        </div>
      </RevealSection>

      {/* Trending This Week + Popular Venues */}
      <RevealSection className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 ep-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-amber-500" />
              <h2 className="text-lg font-bold text-slate-900">Trending This Week</h2>
            </div>
            <Link to="/events" className="text-xs font-medium text-brand-600 hover:underline">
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
                  className="flex items-center justify-between gap-4 py-3 group hover:bg-slate-50 -mx-2 px-2 rounded-lg transition"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 group-hover:text-brand-600 truncate">
                      {ev.name}
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {ev.venue} &bull; {formatDateTime(ev.dateTime)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="block text-sm font-bold text-slate-900 tabular-nums">
                      ${Number(ev.ticketPrice).toFixed(2)}
                    </span>
                    <span className="text-xs font-medium text-emerald-700 tabular-nums">
                      {ev.availableSeats} left
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 ep-card p-6">
          <div className="flex items-center gap-2 mb-4">
            <MapPin className="h-4 w-4 text-slate-500" />
            <h2 className="text-lg font-bold text-slate-900">Popular Venues</h2>
          </div>
          <div className="space-y-2.5">
            {popularVenues.map((venue) => (
              <Link
                key={venue.name}
                to={`/events?venue=${encodeURIComponent(venue.name)}`}
                className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-4 py-3 hover:border-slate-300 hover:bg-white transition"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{venue.name}</p>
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
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 mb-5">
            More Upcoming Events
          </h2>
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
      <RevealSection className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="ep-card p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Why Choose EventPulse
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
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
                <div key={item.title} className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                    <p className="mt-0.5 text-sm text-slate-500">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="ep-card p-7">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            How It Works
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            From discovery to entry in three steps
          </h2>
          <div className="mt-6 space-y-5">
            {HOW_IT_WORKS.map((item) => (
              <div key={item.step} className="flex items-start gap-3.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 font-display text-xs font-bold text-white">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-0.5 text-sm text-slate-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </RevealSection>

      {/* Testimonials */}
      <RevealSection>
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Trusted by Attendees &amp; Organizers
          </p>
          <h2 className="mt-1 text-xl sm:text-2xl font-bold text-slate-900">
            Built for teams and live-event enthusiasts
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((item) => (
            <div key={item.author} className="flex flex-col justify-between ep-card p-6">
              <div>
                <div className="flex gap-1 text-amber-400">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-3.5 text-sm leading-relaxed text-slate-600">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-3.5">
                <p className="text-sm font-semibold text-slate-900">{item.author}</p>
                <p className="text-xs text-slate-500">{item.role}</p>
              </div>
            </div>
          ))}
        </div>
      </RevealSection>

      {/* Newsletter Subscription (Clean high-contrast slate surface, no loud gradient) */}
      <RevealSection>
        <div className="rounded-2xl border border-slate-800 bg-slate-950 px-6 py-9 text-white sm:px-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <h2 className="text-xl sm:text-2xl font-bold">Never miss a headline drop</h2>
              <p className="mt-1 text-sm text-slate-400">
                Receive weekly digests for newly released seats, summits, and live concerts.
              </p>
            </div>
            <div className="w-full max-w-md space-y-2">
              <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    required
                    aria-label="Newsletter email"
                    placeholder="you@company.com"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none"
                  />
                </div>
                <Button type="submit" className="shrink-0">
                  Subscribe
                </Button>
              </form>
              {newsletterStatus && (
                <p className="text-xs font-medium text-emerald-400">{newsletterStatus}</p>
              )}
            </div>
          </div>
        </div>
      </RevealSection>
    </PageTransition>
  );
}
