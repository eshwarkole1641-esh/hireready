interface SkeletonLoaderProps {
  label: string;
  rows?: number;
}

export function SkeletonLoader({ label, rows = 3 }: SkeletonLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className="rounded-xl border border-violet-500/35 bg-[#111827] p-6"
    >
      <p className="mb-4 text-sm font-medium text-cyan-300">{label}</p>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div
            key={idx}
            className="h-14 animate-pulse rounded-lg border border-slate-800/80 bg-[#090D16]"
          />
        ))}
      </div>
    </div>
  );
}
