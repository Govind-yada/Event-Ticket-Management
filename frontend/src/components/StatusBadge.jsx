const BADGE_STYLES = {
  confirmed: 'bg-emerald-50 text-emerald-700 border-emerald-200/80',
  cancelled: 'bg-rose-50 text-rose-700 border-rose-200/80',
  admin: 'bg-brand-50 text-brand-700 border-brand-200/80',
  user: 'bg-slate-100 text-slate-700 border-slate-200',
  technology: 'bg-slate-100 text-slate-700 border-slate-200/80',
  conference: 'bg-slate-100 text-slate-700 border-slate-200/80',
  music: 'bg-slate-100 text-slate-700 border-slate-200/80',
  workshop: 'bg-slate-100 text-slate-700 border-slate-200/80',
  sports: 'bg-slate-100 text-slate-700 border-slate-200/80',
  comedy: 'bg-slate-100 text-slate-700 border-slate-200/80',
};

export default function StatusBadge({ label, variant }) {
  const key = (variant || label || '').toLowerCase();
  const classes = BADGE_STYLES[key] || 'bg-slate-100 text-slate-700 border-slate-200/80';

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium capitalize ${classes}`}
    >
      {label}
    </span>
  );
}
