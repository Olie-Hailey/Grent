export default function ProfileLoading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 space-y-6">
      <div className="rounded-3xl border border-[var(--line)] bg-white/85 p-6 space-y-2.5">
        <div className="skeleton-shimmer h-5 w-36 rounded-md" />
        <div className="skeleton-shimmer h-8 w-44 rounded-xl" />
        <div className="skeleton-shimmer h-4 w-64 rounded" />
      </div>

      <div className="grid gap-6 md:grid-cols-[0.38fr_0.62fr]">
        <div className="rounded-2xl border border-[var(--line)] bg-white p-6 flex flex-col items-center space-y-4">
          <div className="skeleton-shimmer h-20 w-20 rounded-full" />
          <div className="skeleton-shimmer h-5 w-36 rounded" />
          <div className="skeleton-shimmer h-4 w-44 rounded" />
          <div className="skeleton-shimmer h-7 w-32 rounded-full" />
        </div>
        <div className="rounded-2xl border border-[var(--line)] bg-white p-6 space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="skeleton-shimmer h-12 rounded-xl" />
            <div className="skeleton-shimmer h-12 rounded-xl" />
          </div>
          <div className="skeleton-shimmer h-20 w-full rounded-xl" />
          <div className="skeleton-shimmer h-24 w-full rounded-xl" />
          <div className="skeleton-shimmer h-11 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}
