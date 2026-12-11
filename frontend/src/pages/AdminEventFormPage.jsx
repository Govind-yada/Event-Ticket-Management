import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Save } from 'lucide-react';
import { createEvent, fetchEventById, updateEvent } from '../services/eventService';
import { extractErrorMessage, toDateTimeLocalValue } from '../utils/formatters';

const CATEGORIES = ['Technology', 'Music', 'Conference', 'Workshop', 'Sports', 'Comedy', 'Business'];

export default function AdminEventFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({
    eventCode: '',
    name: '',
    venue: '',
    category: 'Technology',
    dateTime: '',
    ticketPrice: '',
    availableSeats: '',
    description: '',
  });
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    fetchEventById(id)
      .then((event) => {
        if (active) {
          setForm({
            eventCode: event.eventCode || '',
            name: event.name || '',
            venue: event.venue || '',
            category: event.category || 'Technology',
            dateTime: toDateTimeLocalValue(event.dateTime),
            ticketPrice: String(event.ticketPrice ?? ''),
            availableSeats: String(event.availableSeats ?? ''),
            description: event.description || '',
          });
        }
      })
      .catch((err) => {
        if (active) setError(extractErrorMessage(err, 'Failed to load event.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        eventCode: form.eventCode.trim().toUpperCase(),
        name: form.name.trim(),
        venue: form.venue.trim(),
        category: form.category.trim(),
        dateTime: new Date(form.dateTime).toISOString(),
        ticketPrice: Number(form.ticketPrice),
        availableSeats: Number(form.availableSeats),
        description: form.description.trim(),
      };

      if (isEditing) {
        await updateEvent(id, payload);
      } else {
        await createEvent(payload);
      }

      navigate('/admin/events');
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to save event. Please check all fields.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto rounded-3xl border border-slate-200 bg-white p-8 animate-pulse space-y-4">
        <div className="h-7 w-48 rounded bg-slate-200" />
        <div className="h-10 w-full rounded bg-slate-100" />
        <div className="h-10 w-full rounded bg-slate-100" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Manage Events
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-900">
          {isEditing ? 'Edit Event' : 'Create New Event'}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          {isEditing
            ? 'Update event schedule, pricing, or venue details.'
            : 'Publish a new upcoming event with unique code and seat inventory.'}
        </p>

        {error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
          >
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Event Code</label>
              <input
                type="text"
                required
                placeholder="e.g. TECH-2027"
                value={form.eventCode}
                onChange={handleChange('eventCode')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm uppercase focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={handleChange('category')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Event Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Global Cloud & AI Summit"
              value={form.name}
              onChange={handleChange('name')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Venue</label>
              <input
                type="text"
                required
                placeholder="e.g. Grand Convention Hall"
                value={form.venue}
                onChange={handleChange('venue')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Date &amp; Time</label>
              <input
                type="datetime-local"
                required
                value={form.dateTime}
                onChange={handleChange('dateTime')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Ticket Price (USD)
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                placeholder="49.99"
                value={form.ticketPrice}
                onChange={handleChange('ticketPrice')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Available Seats
              </label>
              <input
                type="number"
                required
                min="0"
                step="1"
                placeholder="150"
                value={form.availableSeats}
                onChange={handleChange('availableSeats')}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description (optional)
            </label>
            <textarea
              rows={3}
              placeholder="Highlight speakers, schedule, or entry instructions..."
              value={form.description}
              onChange={handleChange('description')}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <Link
              to="/admin/events"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
