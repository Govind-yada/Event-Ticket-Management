export default function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card animate-pulse">
      <div className="h-44 w-full bg-slate-200" />
      <div className="p-5">
        <div className="h-6 w-3/4 rounded bg-slate-200" />
        <div className="mt-4 space-y-2.5">
          <div className="h-4 w-2/3 rounded bg-slate-100" />
          <div className="h-4 w-1/2 rounded bg-slate-100" />
          <div className="h-4 w-1/3 rounded bg-slate-100" />
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4">
          <div className="h-6 w-20 rounded bg-slate-200" />
          <div className="h-10 w-28 rounded-xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}
