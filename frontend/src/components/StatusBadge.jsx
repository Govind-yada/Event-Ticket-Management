const CATEGORY_STYLES = {
  music: 'bg-violet-50 text-violet-700 border-violet-200',
  technology: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  conference: 'bg-sky-50 text-sky-700 border-sky-200',
  workshop: 'bg-amber-50 text-amber-700 border-amber-200',
  sports: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  comedy: 'bg-rose-50 text-rose-700 border-rose-200',
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  admin: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  user: 'bg-slate-100 text-slate-700 border-slate-200',
};

export default function StatusBadge({ label, variant }) {
  const key = (variant || label || '').toLowerCase();
  const classes = CATEGORY_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200';

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${classes}`}
    >
      {label}
    </span>
  );
}
