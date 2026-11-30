import { BannerSkeleton, CatalogGridSkeleton } from "@/components/Skeletons";

export default function HomeLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 space-y-10">
      {/* Hero Skeleton */}
      <div className="rounded-3xl border border-[var(--line)] bg-white/85 p-6 sm:p-8 lg:p-9">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div className="space-y-5">
            <div className="skeleton-shimmer h-7 w-72 rounded-full" />
            <div className="space-y-3">
              <div className="skeleton-shimmer h-12 w-full rounded-xl" />
              <div className="skeleton-shimmer h-12 w-4/5 rounded-xl" />
            </div>
            <div className="space-y-2">
              <div className="skeleton-shimmer h-4 w-full max-w-lg rounded" />
              <div className="skeleton-shimmer h-4 w-2/3 max-w-md rounded" />
            </div>
            <div className="flex gap-3 pt-2">
              <div className="skeleton-shimmer h-12 w-48 rounded-xl" />
              <div className="skeleton-shimmer h-12 w-44 rounded-xl" />
            </div>
          </div>

          <div className="rounded-2xl border border-[var(--line)] bg-slate-50/70 p-6 space-y-4">
            <div className="skeleton-shimmer h-6 w-48 rounded-lg" />
            <div className="grid grid-cols-2 gap-3">
              <div className="skeleton-shimmer h-20 rounded-xl" />
              <div className="skeleton-shimmer h-20 rounded-xl" />
              <div className="skeleton-shimmer h-20 rounded-xl" />
              <div className="skeleton-shimmer h-20 rounded-xl" />
            </div>
            <div className="skeleton-shimmer h-10 w-full rounded-xl" />
          </div>
        </div>
      </div>

      <BannerSkeleton />

      <div className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="skeleton-shimmer h-3 w-32 rounded" />
            <div className="skeleton-shimmer h-8 w-72 rounded-lg" />
          </div>
          <div className="skeleton-shimmer h-10 w-44 rounded-xl" />
        </div>
        <CatalogGridSkeleton count={3} />
      </div>
    </div>
  );
}
