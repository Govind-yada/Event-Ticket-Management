import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { Calendar, MapPin, Ticket, ArrowRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDateTime, isEventStarted } from '../utils/formatters';
import { getEventImage } from '../utils/eventImages';

export default function EventCard({ event, featured = false }) {
  const shouldReduce = useReducedMotion();
  const started = isEventStarted(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const disabled = started || soldOut;
  const imageSrc = getEventImage(event);

  return (
    <motion.article
      whileHover={shouldReduce ? undefined : { y: -3 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={`group h-full flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-card transition-all duration-150 hover:shadow-card-hover ${
        featured
          ? 'border-slate-300 ring-1 ring-brand-600/15'
          : 'border-slate-200/90 hover:border-slate-300'
      }`}
    >
      <div>
        <div className="relative h-44 w-full overflow-hidden bg-slate-100">
          <img
            src={imageSrc}
            alt={event.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <StatusBadge label={event.category} />
            {featured ? (
              <span className="rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                Featured
              </span>
            ) : (
              <span className="rounded-md bg-slate-950/75 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-200">
                {event.eventCode}
              </span>
            )}
          </div>

          {soldOut && (
            <div className="absolute bottom-3 left-3 rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white">
              Sold Out
            </div>
          )}
        </div>

        <div className="p-5">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2 min-h-[2.75rem]">
            <Link to={`/events/${event.id}`}>{event.name}</Link>
          </h3>

          <div className="mt-3 space-y-1.5 text-sm text-slate-600">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-slate-400 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400 shrink-0" />
              <span>{formatDateTime(event.dateTime)}</span>
            </div>
            <div className="flex items-center gap-2">
              <Ticket className="h-4 w-4 text-slate-400 shrink-0" />
              <span
                className={
                  soldOut
                    ? 'font-medium text-rose-600'
                    : event.availableSeats <= 10
                      ? 'font-medium text-amber-600'
                      : 'text-slate-600'
                }
              >
                {soldOut ? 'Sold Out' : `${event.availableSeats} seats available`}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-5">
        <div className="flex items-center justify-between border-t border-slate-100 pt-4">
          <div>
            <span className="block text-[11px] font-medium text-slate-400">Ticket Price</span>
            <span className="text-lg font-bold text-slate-900 tabular-nums">
              {formatCurrency(event.ticketPrice)}
            </span>
          </div>

          {disabled ? (
            <button
              type="button"
              disabled
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-sm font-medium text-slate-400 cursor-not-allowed"
            >
              {started ? 'Event Started' : 'Sold Out'}
            </button>
          ) : (
            <Link
              to={`/events/${event.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-700 active:scale-[0.98]"
            >
              Book Now
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
        </div>
      </div>
    </motion.article>
  );
}
