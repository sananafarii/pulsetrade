"use client";

export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-lg bg-surface2 ${className}`} />;
}

export function WatchlistSkeleton() {
  return (
    <section aria-label="Loading watchlist" className="rounded-xl border border-border bg-surface p-3">
      <Skeleton className="mb-3 h-4 w-24" />
      <Skeleton className="mb-3 h-10 w-full" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-14 w-full" />
        ))}
      </div>
    </section>
  );
}

export function ChartSkeleton() {
  return (
    <section aria-label="Loading chart" className="rounded-xl border border-border bg-surface p-4">
      <div className="mb-3 flex items-center gap-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-8 w-40" />
        <Skeleton className="ml-auto h-8 w-48" />
      </div>
      <Skeleton className="h-[320px] w-full" />
    </section>
  );
}

export function OrderBookSkeleton() {
  return (
    <section aria-label="Loading order book" className="rounded-xl border border-border bg-surface p-4">
      <Skeleton className="mb-3 h-4 w-28" />
      <div className="flex flex-col gap-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <Skeleton key={i} className="h-5 w-full" />
        ))}
      </div>
    </section>
  );
}
