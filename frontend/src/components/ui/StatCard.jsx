import { AnimatedCounter } from './MotionPrimitives';

export default function StatCard({
  label,
  value = 0,
  prefix = '',
  decimals = 0,
  icon: Icon,
  tone = 'text-slate-500',
  loading = false,
}) {
  return (
    <div className="ep-card p-5 transition-colors hover:border-slate-300">
      <div className="flex items-center justify-between text-xs font-medium text-slate-500">
        <span>{label}</span>
        {Icon && <Icon className={`h-4 w-4 ${tone}`} />}
      </div>
      <p className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
        {loading ? (
          <span className="inline-block h-8 w-16 animate-pulse rounded bg-slate-100" />
        ) : (
          <AnimatedCounter value={value} prefix={prefix} decimals={decimals} />
        )}
      </p>
    </div>
  );
}
