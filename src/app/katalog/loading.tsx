import { CatalogFilterSkeleton, CatalogGridSkeleton } from "@/components/Skeletons";

export default function KatalogLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      <div className="mb-6 rounded-3xl border border-[var(--line)] bg-white/85 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-3 flex-1 min-w-[240px]">
          <div className="skeleton-shimmer h-3 w-28 rounded" />
          <div className="skeleton-shimmer h-9 w-80 max-w-full rounded-xl" />
          <div className="skeleton-shimmer h-4 w-full max-w-xl rounded" />
        </div>
        <div className="skeleton-shimmer h-10 w-40 rounded-xl" />
      </div>

      <CatalogFilterSkeleton />
      <CatalogGridSkeleton count={6} />
    </div>
  );
}
