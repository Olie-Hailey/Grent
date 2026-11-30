export function PhoneCardSkeleton() {
  return (
    <div className="flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 shadow-2xs">
      <div className="skeleton-shimmer mb-4 h-40 w-full rounded-xl" />

      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="skeleton-shimmer h-5 w-20 rounded-lg" />
        <div className="skeleton-shimmer h-5 w-24 rounded-full" />
      </div>

      <div className="skeleton-shimmer mb-2 h-6 w-3/4 rounded-lg" />
      <div className="skeleton-shimmer mb-4 h-4 w-1/2 rounded-md" />

      <div className="mb-4 space-y-2">
        <div className="skeleton-shimmer h-3.5 w-full rounded" />
        <div className="skeleton-shimmer h-3.5 w-5/6 rounded" />
      </div>

      <div className="skeleton-shimmer mb-4 h-16 w-full rounded-xl" />

      <div className="mt-auto flex items-center justify-between gap-3 pt-1">
        <div className="space-y-1.5">
          <div className="skeleton-shimmer h-3 w-14 rounded" />
          <div className="skeleton-shimmer h-6 w-28 rounded-lg" />
        </div>
        <div className="skeleton-shimmer h-10 w-28 rounded-xl" />
      </div>
    </div>
  );
}

export function CatalogFilterSkeleton() {
  return (
    <div className="mb-8 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12 items-end">
        <div className="lg:col-span-4 space-y-2">
          <div className="skeleton-shimmer h-3 w-28 rounded" />
          <div className="skeleton-shimmer h-10 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-5 space-y-2">
          <div className="skeleton-shimmer h-3 w-36 rounded" />
          <div className="skeleton-shimmer h-10 w-full rounded-xl" />
        </div>
        <div className="sm:col-span-2 lg:col-span-3 flex gap-2">
          <div className="skeleton-shimmer h-10 flex-1 rounded-xl" />
          <div className="skeleton-shimmer h-10 w-20 rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function BannerSkeleton() {
  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="skeleton-shimmer h-11 w-11 shrink-0 rounded-xl" />
          <div className="space-y-2">
            <div className="skeleton-shimmer h-4 w-52 rounded-md" />
            <div className="skeleton-shimmer h-3.5 w-72 max-w-full rounded-md" />
          </div>
        </div>
        <div className="skeleton-shimmer h-9 w-36 rounded-xl" />
      </div>
    </div>
  );
}

export function CatalogGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <PhoneCardSkeleton key={index} />
      ))}
    </div>
  );
}
