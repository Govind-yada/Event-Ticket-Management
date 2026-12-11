import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, ArrowRight } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { formatCurrency, formatDateTime, isEventStarted } from '../utils/formatters';

export default function EventCard({ event }) {
  const started = isEventStarted(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const disabled = started || soldOut;

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-brand-200">
      <div>
        <div className="flex items-center justify-between gap-2">
          <StatusBadge label={event.category} />
          <span className="font-mono text-xs font-medium text-slate-400">{event.eventCode}</span>
        </div>

        <h3 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-brand-600 transition-colors line-clamp-2">
          <Link to={`/events/${event.id}`}>{event.name}</Link>
        </h3>

        <div className="mt-4 space-y-2 text-sm text-slate-600">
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
                  ? 'font-semibold text-rose-600'
                  : event.availableSeats <= 10
                    ? 'font-semibold text-amber-600'
                    : 'text-slate-600'
              }
            >
              {soldOut ? 'Sold Out' : `${event.availableSeats} seats available`}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
        <div>
          <span className="block text-xs text-slate-400">Ticket Price</span>
          <span className="text-xl font-extrabold text-slate-900">
            {formatCurrency(event.ticketPrice)}
          </span>
        </div>

        {disabled ? (
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-400 cursor-not-allowed"
          >
            {started ? 'Event Started' : 'Sold Out'}
          </button>
        ) : (
          <Link
            to={`/events/${event.id}`}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
          >
            Book Now
            <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </article>
  );
}
