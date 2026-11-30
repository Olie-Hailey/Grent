type Props = {
  status: string;
};

const STEPS = [
  { key: "PENDING", label: "Dipesan", desc: "Menunggu konfirmasi kasir/admin" },
  { key: "APPROVED", label: "Disetujui", desc: "Lunas & unit siap diambil di toko" },
  { key: "ACTIVE", label: "Sedang Dipakai", desc: "Masa rental sedang berjalan" },
  { key: "COMPLETED", label: "Selesai", desc: "Unit dikembalikan & deposit cair" },
];

export function OrderStatusStepper({ status }: Props) {
  if (status === "CANCELLED") {
    return (
      <div className="rounded-xl border border-rose-300/60 bg-rose-50/70 dark:bg-rose-950/40 dark:border-rose-900/60 px-3.5 py-2.5 text-xs text-rose-800 dark:text-rose-300 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-600 text-white font-bold text-[10px]">
            ✕
          </span>
          <span className="font-semibold">Pesanan Dibatalkan · Unit telah dikembalikan ke etalase</span>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider bg-rose-100 dark:bg-rose-900/60 px-2 py-0.5 rounded text-rose-900 dark:text-rose-200">
          Status: Cancelled
        </span>
      </div>
    );
  }

  // Cari index status saat ini
  const statusIndexMap: Record<string, number> = {
    PENDING: 0,
    APPROVED: 1,
    ACTIVE: 2,
    COMPLETED: 3,
  };

  const currentIndex = statusIndexMap[status] ?? 0;

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
        <span className="font-bold text-[var(--ink)]">Alur Status Rental:</span>
        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
          Langkah {currentIndex + 1} dari 4 ({STEPS[currentIndex]?.label})
        </span>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {STEPS.map((step, idx) => {
          const isPassed = idx < currentIndex;
          const isCurrent = idx === currentIndex;

          return (
            <div key={step.key} className="space-y-1">
              {/* Progress bar line */}
              <div
                className={`h-1.5 w-full rounded-full transition-all duration-300 ${
                  isPassed
                    ? "bg-emerald-600 dark:bg-emerald-500"
                    : isCurrent
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-slate-200 dark:bg-slate-800"
                }`}
              />

              <div className="flex items-center gap-1.5">
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
                    isPassed
                      ? "bg-emerald-600 text-white"
                      : isCurrent
                      ? "bg-emerald-500 text-white ring-2 ring-emerald-200 dark:ring-emerald-900"
                      : "bg-slate-200 dark:bg-slate-800 text-slate-500"
                  }`}
                >
                  {isPassed ? "✓" : idx + 1}
                </span>
                <span
                  className={`text-[10px] sm:text-xs truncate font-bold ${
                    isCurrent
                      ? "text-emerald-700 dark:text-emerald-400"
                      : isPassed
                      ? "text-[var(--ink)]"
                      : "text-[var(--muted)]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
