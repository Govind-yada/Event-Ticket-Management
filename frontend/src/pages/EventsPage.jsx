import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarX2, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchEvents, searchEvents } from '../services/eventService';
import EventCard from '../components/EventCard';
import EventFilters from '../components/EventFilters';
import SkeletonCard from '../components/SkeletonCard';
import { extractErrorMessage } from '../utils/formatters';

const INITIAL_FILTERS = {
  q: '',
  category: '',
  venue: '',
  minPrice: '',
  maxPrice: '',
  startDate: '',
  endDate: '',
};

export default function EventsPage() {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    category: searchParams.get('category') || '',
  }));
  const [appliedFilters, setAppliedFilters] = useState(() => ({
    ...INITIAL_FILTERS,
    category: searchParams.get('category') || '',
  }));
  const [page, setPage] = useState(1);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadEvents = useCallback(async (activeFilters, activePage) => {
    setLoading(true);
    setError('');
    try {
      const hasFilters = Object.values(activeFilters).some((val) => String(val).trim() !== '');
      const data = hasFilters
        ? await searchEvents({ ...activeFilters, page: activePage, limit: 9 })
        : await fetchEvents({ page: activePage, limit: 9 });

      setEvents(data.events || []);
      setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load events.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents(appliedFilters, page);
  }, [appliedFilters, page, loadEvents]);

  const handleApplyFilters = () => {
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Upcoming Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search by keyword, venue, category, date range, or ticket price.
          </p>
        </div>
        <span className="text-sm font-medium text-slate-500">
          {pagination.total} event{pagination.total === 1 ? '' : 's'} found
        </span>
      </div>

      <EventFilters
        filters={filters}
        onChange={setFilters}
        onSubmit={handleApplyFilters}
        onReset={handleResetFilters}
      />

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <CalendarX2 className="mx-auto h-10 w-10 text-slate-400" />
          <h3 className="mt-3 text-base font-bold text-slate-900">No matching events</h3>
          <p className="mt-1 text-sm text-slate-500">
            Try widening your date range, price filter, or search terms.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </button>
              <span className="text-sm font-medium text-slate-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
