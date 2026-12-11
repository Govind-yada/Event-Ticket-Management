import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';

const CATEGORIES = ['', 'Music', 'Technology', 'Conference', 'Workshop', 'Sports', 'Comedy'];

export default function EventFilters({ filters, onChange, onSubmit, onReset }) {
  const handleField = (field) => (e) => {
    onChange({ ...filters, [field]: e.target.value });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-4">
        <SlidersHorizontal className="h-4 w-4 text-brand-600" />
        <span>Search & Filter Events</span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2 relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search events"
            placeholder="Search name, venue, or category..."
            value={filters.q}
            onChange={handleField('q')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          />
        </div>

        <div>
          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={handleField('category')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          >
            <option value="">All Categories</option>
            {CATEGORIES.filter(Boolean).map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <input
            type="number"
            min="0"
            aria-label="Minimum price"
            placeholder="Min price ($)"
            value={filters.minPrice}
            onChange={handleField('minPrice')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <input
            type="number"
            min="0"
            aria-label="Maximum price"
            placeholder="Max price ($)"
            value={filters.maxPrice}
            onChange={handleField('maxPrice')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition"
          >
            Apply
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset filters"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-slate-600 hover:bg-slate-100 transition"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">From Date</label>
          <input
            type="date"
            aria-label="Start date"
            value={filters.startDate}
            onChange={handleField('startDate')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">To Date</label>
          <input
            type="date"
            aria-label="End date"
            value={filters.endDate}
            onChange={handleField('endDate')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-500 mb-1">Venue</label>
          <input
            type="text"
            aria-label="Filter by venue"
            placeholder="e.g. Grand Arena"
            value={filters.venue}
            onChange={handleField('venue')}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none"
          />
        </div>
      </div>
    </form>
  );
}
