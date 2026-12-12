import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, SlidersHorizontal, RotateCcw, ChevronDown } from 'lucide-react';
import Button from './ui/Button';

const CATEGORIES = ['Music', 'Technology', 'Conference', 'Workshop', 'Sports', 'Comedy'];

export default function EventFilters({ filters, onChange, onSubmit, onReset }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleField = (field) => (e) => {
    onChange({ ...filters, [field]: e.target.value });
  };

  const handleChipClick = (cat) => {
    const nextFilters = { ...filters, category: cat };
    onChange(nextFilters);
    onSubmit(nextFilters);
  };

  const activeAdvancedCount = useMemo(
    () =>
      [filters.startDate, filters.endDate, filters.minPrice, filters.maxPrice].filter(
        (v) => String(v || '').trim() !== ''
      ).length,
    [filters.startDate, filters.endDate, filters.minPrice, filters.maxPrice]
  );

  const priceCeiling = filters.maxPrice !== '' ? Number(filters.maxPrice) : 500;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="ep-card p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <SlidersHorizontal className="h-4 w-4 text-slate-500" />
          <span>Search &amp; Filter Events</span>
        </div>

        <button
          type="button"
          onClick={() => setShowAdvanced((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
        >
          <span>
            {showAdvanced ? 'Hide filters' : 'More filters'}
            {activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}
          </span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${
              showAdvanced ? 'rotate-180' : ''
            }`}
          />
        </button>
      </div>

      {/* Primary search row */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-5 relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            aria-label="Search events"
            placeholder="Search name, venue, or category..."
            value={filters.q}
            onChange={handleField('q')}
            className="ep-input pl-10"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            aria-label="Filter by category"
            value={filters.category}
            onChange={handleField('category')}
            className="ep-input"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:col-span-2">
          <input
            type="text"
            aria-label="Filter by venue"
            placeholder="Venue (e.g. Grand)"
            value={filters.venue}
            onChange={handleField('venue')}
            className="ep-input"
          />
        </div>

        <div className="lg:col-span-2 flex gap-2">
          <Button type="submit" className="flex-1">
            Apply
          </Button>
          <button
            type="button"
            onClick={onReset}
            title="Reset filters"
            aria-label="Clear filters"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-slate-600 hover:bg-slate-100 transition"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Instant category quick chips */}
      <div className="mt-3.5 flex flex-wrap gap-1.5">
        {['', ...CATEGORIES].map((cat) => {
          const active = filters.category === cat;
          return (
            <button
              key={cat || 'all'}
              type="button"
              onClick={() => handleChipClick(cat)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              {cat || 'All'}
            </button>
          );
        })}
      </div>

      {/* Collapsible Advanced Filters */}
      <AnimatePresence initial={false}>
        {showAdvanced && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">From Date</label>
                <input
                  type="date"
                  aria-label="Start date"
                  value={filters.startDate}
                  onChange={handleField('startDate')}
                  className="ep-input py-2"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">To Date</label>
                <input
                  type="date"
                  aria-label="End date"
                  value={filters.endDate}
                  onChange={handleField('endDate')}
                  className="ep-input py-2"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Min ($)</label>
                  <input
                    type="number"
                    min="0"
                    aria-label="Minimum price"
                    placeholder="0"
                    value={filters.minPrice}
                    onChange={handleField('minPrice')}
                    className="ep-input py-2"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-500 mb-1">Max ($)</label>
                  <input
                    type="number"
                    min="0"
                    aria-label="Maximum price"
                    placeholder="500"
                    value={filters.maxPrice}
                    onChange={handleField('maxPrice')}
                    className="ep-input py-2"
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 mb-1">
                  <span>Price Ceiling</span>
                  <span className="text-slate-900 font-semibold tabular-nums">
                    {filters.maxPrice !== '' ? `Up to $${priceCeiling}` : 'Any price'}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="500"
                  step="10"
                  aria-label="Price ceiling slider"
                  value={Math.min(500, priceCeiling)}
                  onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
                  className="mt-2 w-full accent-brand-600 cursor-pointer"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
