"use client";

import { useEffect, useMemo, useState } from "react";
import { useToast } from "@/components/ToastProvider";
import { PromoScheduleDetail } from "@/components/PromoScheduleDetail";
import {
  formatDateLabelId,
  getPromosForDate,
  getPromoTimeStatus,
  getWibNow,
  type PromoEvent,
  type WibNow,
} from "@/lib/promo-schedule";

const DAYS_HEADER = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const REMINDER_KEY = "grent_promo_reminders";

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function PromoCalendarWidget() {
  const { showToast } = useToast();
  const [now, setNow] = useState<WibNow | null>(null);
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11);
  const [selectedDate, setSelectedDate] = useState("");
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const [reminders, setReminders] = useState<string[]>([]);

  useEffect(() => {
    const initTimer = setTimeout(() => {
      const initial = getWibNow();
      setNow(initial);
      setViewYear(initial.year);
      setViewMonth(initial.month - 1);
      setSelectedDate(initial.dateStr);

      try {
        const saved = localStorage.getItem(REMINDER_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) setReminders(parsed);
        }
      } catch {
        // Abaikan error localStorage
      }
    }, 0);

    const timer = setInterval(() => {
      setNow(getWibNow());
    }, 1000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(timer);
    };
  }, []);

  const todayPromos = useMemo(
    () => (now ? getPromosForDate(now.dateStr) : []),
    [now]
  );

  const liveTodayCount = useMemo(() => {
    if (!now) return 0;
    return todayPromos.filter(
      (p) => getPromoTimeStatus(now.dateStr, p, now).status === "LIVE"
    ).length;
  }, [now, todayPromos]);

  const nextTodayPromo = useMemo(() => {
    if (!now) return null;
    return (
      todayPromos.find(
        (p) => getPromoTimeStatus(now.dateStr, p, now).status === "UPCOMING"
      ) ?? null
    );
  }, [now, todayPromos]);

  const selectedPromos = useMemo(
    () => (selectedDate ? getPromosForDate(selectedDate) : []),
    [selectedDate]
  );

  function shiftMonth(delta: number) {
    const dt = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(dt.getFullYear());
    setViewMonth(dt.getMonth());
  }

  function jumpToToday() {
    if (!now) return;
    setViewYear(now.year);
    setViewMonth(now.month - 1);
    setSelectedDate(now.dateStr);
  }

  function handleToggleReminder(promo: PromoEvent, dateStr: string) {
    const exists = reminders.includes(promo.id);
    const updated = exists
      ? reminders.filter((id) => id !== promo.id)
      : [...reminders, promo.id];
    setReminders(updated);
    try {
      localStorage.setItem(REMINDER_KEY, JSON.stringify(updated));
    } catch {
      // Abaikan error localStorage
    }
    showToast(
      exists
        ? `Pengingat untuk ${promo.title} dimatikan.`
        : `Pengingat diaktifkan: ${promo.title} (${formatDateLabelId(dateStr)}, ${promo.startTime} WIB).`,
      exists ? "info" : "success"
    );
  }

  if (!now || !selectedDate) {
    return (
      <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800/60" />
      </section>
    );
  }

  const firstDayOffset = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
  const totalDays = new Date(viewYear, viewMonth + 1, 0).getDate();
  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const cells: Array<{ dayNum: number; dateStr: string } | null> = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ dayNum: d, dateStr: `${viewYear}-${pad2(viewMonth + 1)}-${pad2(d)}` });
  }

  return (
    <section className="rounded-2xl sm:rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-8 shadow-[0_4px_24px_rgba(15,23,42,0.03)] space-y-5 sm:space-y-6">
      {/* Banner Jam WIB Live */}
      <div className="flex flex-col gap-4 rounded-2xl border border-emerald-200/70 dark:border-emerald-900/60 bg-gradient-to-r from-emerald-50/80 via-white to-slate-50 dark:from-emerald-950/40 dark:via-slate-900 dark:to-slate-900 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              Waktu Promo Live (WIB)
            </span>
            <span className="text-xs font-medium text-[var(--muted)]">{now.fullDateLabel}</span>
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-black tracking-tight text-[var(--ink)]">
            {now.timeStr} <span className="text-sm font-bold text-[var(--accent)]">WIB</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-3.5 py-2 text-xs">
            {liveTodayCount > 0 ? (
              <p className="font-bold text-emerald-700 dark:text-emerald-400">
                {liveTodayCount} promo sedang berlangsung sekarang
              </p>
            ) : nextTodayPromo ? (
              <p className="font-semibold text-[var(--ink)]">
                Promo berikutnya: <span className="text-[var(--accent)]">{nextTodayPromo.startTime} WIB</span>
              </p>
            ) : (
              <p className="font-medium text-[var(--muted)]">
                Promo hari ini selesai — cek tanggal besok
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={jumpToToday}
            className="btn-tactile rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            Jadwal Hari Ini
          </button>
        </div>
      </div>

      {/* Grid Kalender & Detail Promo */}
      <div className="grid gap-5 md:grid-cols-[1.05fr_0.95fr] md:items-start">
        <div className="rounded-2xl border border-[var(--line)] bg-white dark:bg-slate-900/50 p-3.5 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Kalender Promo
              </p>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--ink)] capitalize">
                {monthLabel}
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Bulan sebelumnya"
                onClick={() => shiftMonth(-1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-slate-50 dark:bg-slate-800 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Bulan berikutnya"
                onClick={() => shiftMonth(1)}
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--line)] bg-slate-50 dark:bg-slate-800 text-xs font-bold text-[var(--ink)] hover:border-[var(--accent)] cursor-pointer"
              >
                →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--muted)]">
            {DAYS_HEADER.map((d) => (
              <div key={d} className="py-1">{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
            {cells.map((cell, idx) => {
              if (!cell) return <div key={`empty-${idx}`} />;
              const dayPromos = getPromosForDate(cell.dateStr);
              const hasPromo = dayPromos.length > 0;
              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === now.dateStr;
              const isHovered = hoveredDate === cell.dateStr && hasPromo;
              const rowIndex = Math.floor(idx / 7);
              const colIndex = idx % 7;

              const bubbleVertical =
                rowIndex === 0 ? "top-full mt-1.5" : "bottom-full mb-1.5";
              const bubbleHorizontal =
                colIndex <= 1
                  ? "left-0"
                  : colIndex >= 5
                  ? "right-0"
                  : "left-1/2 -translate-x-1/2";

              return (
                <div
                  key={cell.dateStr}
                  className="relative"
                  onMouseEnter={() => hasPromo && setHoveredDate(cell.dateStr)}
                  onMouseLeave={() => setHoveredDate(null)}
                >
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onFocus={() => hasPromo && setHoveredDate(cell.dateStr)}
                    onBlur={() => setHoveredDate(null)}
                    onClick={() => setSelectedDate(cell.dateStr)}
                    className={`flex h-9 sm:h-10 w-full items-center justify-center rounded-xl border text-xs font-bold transition cursor-pointer ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-600 text-white shadow-sm"
                        : hasPromo
                        ? "border-emerald-300 bg-emerald-100/90 text-emerald-900 hover:bg-emerald-200/80 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-200"
                        : "border-transparent bg-slate-50/70 text-[var(--muted)] hover:border-[var(--line)] hover:bg-slate-100 dark:bg-slate-800/40 dark:hover:bg-slate-800"
                    } ${
                      isToday
                        ? "ring-2 ring-slate-900 dark:ring-slate-100 ring-offset-1 dark:ring-offset-slate-900"
                        : ""
                    }`}
                  >
                    {cell.dayNum}
                  </button>

                  {isHovered && (
                    <div
                      role="tooltip"
                      className={`pointer-events-none absolute z-30 w-max max-w-[min(210px,calc(100vw-3rem))] rounded-xl border border-slate-700 bg-slate-900/95 px-3 py-2 text-left text-white shadow-xl backdrop-blur-sm ${bubbleVertical} ${bubbleHorizontal}`}
                    >
                      <div className="space-y-1.5">
                        {dayPromos.slice(0, 2).map((p) => (
                          <div key={p.id} className="leading-tight">
                            <p className="text-[11px] font-bold text-white truncate">
                              {p.title}
                            </p>
                            <p className="font-mono text-[10px] text-emerald-300">
                              {p.startTime} – {p.endTime} WIB
                            </p>
                          </div>
                        ))}
                        {dayPromos.length > 2 && (
                          <p className="text-[10px] font-semibold text-slate-300">
                            +{dayPromos.length - 2} promo lainnya
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3.5 border-t border-[var(--line)] pt-3 text-[11px] text-[var(--muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded border border-emerald-300 bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60" />
              Ada Promo
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-emerald-600" />
              Dipilih
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded ring-2 ring-slate-900 dark:ring-slate-100 bg-white dark:bg-slate-900" />
              Hari Ini
            </span>
          </div>
        </div>

        <PromoScheduleDetail
          selectedDate={selectedDate}
          promos={selectedPromos}
          now={now}
          reminders={reminders}
          onToggleReminder={handleToggleReminder}
        />
      </div>
    </section>
  );
}
