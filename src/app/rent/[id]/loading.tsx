export default function RentDetailLoading() {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-5 lg:gap-6 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="space-y-4">
        <div className="skeleton-shimmer h-9 w-48 rounded-xl" />
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 space-y-5">
          <div className="skeleton-shimmer h-48 w-full rounded-xl" />
          <div className="flex justify-between">
            <div className="skeleton-shimmer h-6 w-20 rounded-md" />
            <div className="skeleton-shimmer h-5 w-28 rounded" />
          </div>
          <div className="skeleton-shimmer h-8 w-3/4 rounded-lg" />
          <div className="skeleton-shimmer h-4 w-1/2 rounded" />
          <div className="skeleton-shimmer h-28 w-full rounded-xl" />
        </div>
      </section>

      <section className="space-y-4">
        <div className="skeleton-shimmer h-8 w-56 rounded-lg" />
        <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 space-y-5">
          <div className="skeleton-shimmer h-16 w-full rounded-xl" />
          <div className="grid grid-cols-2 gap-4">
            <div className="skeleton-shimmer h-12 rounded-xl" />
            <div className="skeleton-shimmer h-12 rounded-xl" />
          </div>
          <div className="skeleton-shimmer h-24 w-full rounded-xl" />
          <div className="skeleton-shimmer h-20 w-full rounded-2xl" />
          <div className="skeleton-shimmer h-12 w-full rounded-xl" />
        </div>
      </section>
    </div>
  );
}
