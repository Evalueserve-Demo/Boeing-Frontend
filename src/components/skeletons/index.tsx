import { Skeleton } from "@/components/ui/skeleton";

const bone = "bg-color-border/70";

/** Same box as KpiCard (h-56) so nothing jumps when data lands. */
export const DashboardCardSkeleton = ({ compact = false }: { compact?: boolean }) => (
  <div
    aria-hidden
    className={`flex flex-col gap-3 rounded-[10px] border border-color-border bg-color-surface ${compact ? "h-[148px] p-space-16" : "h-56 p-space-24"}`}
  >
    <Skeleton className={`h-4 w-2/5 ${bone}`} />
    <Skeleton className={`${compact ? "h-7" : "h-10"} w-1/3 ${bone}`} />
    <Skeleton className={`h-3 w-4/5 ${bone}`} />
    {!compact && <Skeleton className={`h-3 w-1/2 ${bone}`} />}
  </div>
);

export const CardGridSkeleton = ({ count, compact, className }: { count: number; compact?: boolean; className: string }) => (
  <div className={className} role="status" aria-label="Loading">
    {Array.from({ length: count }, (_, i) => (
      <DashboardCardSkeleton key={i} {...(compact ? { compact } : {})} />
    ))}
  </div>
);

export const ChartSkeleton = ({ height = 320 }: { height?: number }) => (
  <div role="status" aria-label="Loading chart" className="flex flex-col gap-3" style={{ minHeight: height }}>
    <Skeleton className={`h-3 w-1/3 ${bone}`} />
    <Skeleton className={`w-full flex-1 ${bone}`} />
    <Skeleton className={`h-3 w-1/4 ${bone}`} />
  </div>
);

export const TableSkeleton = ({ rows = 4, cols = 4 }: { rows?: number; cols?: number }) => (
  <div role="status" aria-label="Loading table" className="flex flex-col gap-2">
    <Skeleton className={`h-10 w-full ${bone}`} />
    {Array.from({ length: rows }, (_, r) => (
      <div key={r} className="grid gap-4 px-2 py-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }, (_, c) => (
          <Skeleton key={c} className={`h-3 ${bone}`} />
        ))}
      </div>
    ))}
  </div>
);
