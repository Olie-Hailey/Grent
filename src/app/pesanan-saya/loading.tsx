export default function PesananSayaLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 space-y-6">
      <div className="rounded-3xl border border-[var(--line)] bg-white/85 p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2.5 flex-1">
          <div className="skeleton-shimmer h-5 w-40 rounded-md" />
          <div className="skeleton-shimmer h-8 w-72 rounded-xl" />
          <div className="skeleton-shimmer h-4 w-96 max-w-full rounded" />
        </div>
        <div className="flex gap-3">
          <div className="skeleton-shimmer h-10 w-36 rounded-xl" />
          <div className="skeleton-shimmer h-10 w-28 rounded-xl" />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <div className="skeleton-shimmer h-20 rounded-2xl" />
        <div className="skeleton-shimmer h-20 rounded-2xl" />
        <div className="col-span-2 sm:col-span-1 skeleton-shimmer h-20 rounded-2xl" />
      </div>

      <div className="space-y-4">
        {[1, 2, 3].map((item) => (
          <div key={item} className="rounded-2xl border border-[var(--line)] bg-white p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="skeleton-shimmer h-16 w-16 rounded-xl" />
                <div className="space-y-2">
                  <div className="skeleton-shimmer h-4 w-32 rounded" />
                  <div className="skeleton-shimmer h-5 w-48 rounded" />
                </div>
              </div>
              <div className="skeleton-shimmer h-10 w-28 rounded-lg" />
            </div>
            <div className="skeleton-shimmer h-12 w-full rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
