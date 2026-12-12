import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CalendarX2, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchEvents, searchEvents } from '../services/eventService';
import EventCard from '../components/EventCard';
import EventFilters from '../components/EventFilters';
import SkeletonCard from '../components/SkeletonCard';
import AlertBanner from '../components/ui/AlertBanner';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { PageTransition, StaggerGrid, StaggerItem } from '../components/ui/MotionPrimitives';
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
  const searchParamKey = searchParams.toString();

  const buildFiltersFromParams = useCallback(() => {
    const params = new URLSearchParams(searchParamKey);
    return {
      ...INITIAL_FILTERS,
      q: params.get('q') || '',
      category: params.get('category') || '',
      venue: params.get('venue') || '',
    };
  }, [searchParamKey]);

  const [filters, setFilters] = useState(buildFiltersFromParams);
  const [appliedFilters, setAppliedFilters] = useState(buildFiltersFromParams);
  const [page, setPage] = useState(1);
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const nextFilters = buildFiltersFromParams();
    setFilters(nextFilters);
    setAppliedFilters(nextFilters);
    setPage(1);
  }, [buildFiltersFromParams]);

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

  const handleApplyFilters = (overrideFilters) => {
    setPage(1);
    setAppliedFilters({ ...(overrideFilters || filters) });
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            Live Catalog
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-slate-900">Upcoming Events</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search by keyword, venue, category, date range, or ticket price.
          </p>
        </div>
        <span className="inline-flex w-fit items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 tabular-nums">
          {pagination.total} event{pagination.total === 1 ? '' : 's'} found
        </span>
      </div>

      <EventFilters
        filters={filters}
        onChange={setFilters}
        onSubmit={handleApplyFilters}
        onReset={handleResetFilters}
      />

      <AlertBanner message={error} />

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarX2}
          title="No matching events"
          description="No upcoming events matched your current filter criteria. Try adjusting the price range, date window, or search keywords."
          action={<Button onClick={handleResetFilters}>Clear All Filters</Button>}
        />
      ) : (
        <>
          <StaggerGrid className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <StaggerItem key={event.id}>
                <EventCard event={event} />
              </StaggerItem>
            ))}
          </StaggerGrid>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                Previous
              </Button>
              <span className="text-sm font-medium text-slate-600 tabular-nums">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </PageTransition>
  );
}
