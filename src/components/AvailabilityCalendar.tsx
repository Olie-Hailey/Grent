"use client";

import { useMemo, useState } from "react";
import { toDateInputValue } from "@/lib/utils";

type BookedRange = { startDate: string; endDate: string };

type Props = {
  bookedRanges: BookedRange[];
  startDate: string;
  endDate: string;
  onSelectDates: (nextStart: string, nextEnd: string) => void;
};

const DAYS_HEADER = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function addDaysStr(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/**
 * Mini kalender bulanan untuk melihat tanggal terisi dan memilih rentang sewa secara visual.
 */
export function AvailabilityCalendar({
  bookedRanges,
  startDate,
  endDate,
  onSelectDates,
}: Props) {
  const todayStr = useMemo(() => toDateInputValue(new Date()), []);
  const now = useMemo(() => new Date(), []);
  const [viewMonth, setViewMonth] = useState(
    () => new Date(now.getFullYear(), now.getMonth(), 1)
  );
  const [pickingEnd, setPickingEnd] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const canGoPrev =
    viewMonth.getFullYear() > now.getFullYear() ||
    (viewMonth.getFullYear() === now.getFullYear() &&
      viewMonth.getMonth() > now.getMonth());

  function shiftMonth(delta: number) {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  function isDateBooked(dayStr: string): boolean {
    return bookedRanges.some(
      (b) => dayStr >= b.startDate && dayStr < b.endDate
    );
  }

  function hasBookedBetween(fromStr: string, toStr: string): boolean {
    return bookedRanges.some(
      (b) => fromStr < b.endDate && toStr > b.startDate
    );
  }

  function handleDayClick(dayStr: string) {
    setHint(null);
    if (!pickingEnd || dayStr <= startDate) {
      const nextEnd = addDaysStr(dayStr, 1);
      onSelectDates(dayStr, nextEnd);
      setPickingEnd(true);
      return;
    }

    if (hasBookedBetween(startDate, dayStr)) {
      setHint("Rentang melewati jadwal terisi. Mulai ulang dari tanggal yang dipilih.");
      onSelectDates(dayStr, addDaysStr(dayStr, 1));
      setPickingEnd(true);
      return;
    }

    onSelectDates(startDate, dayStr);
    setPickingEnd(false);
  }

  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const totalDays = new Date(year, month + 1, 0).getDate();
  const monthLabel = viewMonth.toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
  });

  const cells: Array<{ dayNum: number; dateStr: string } | null> = [];
  for (let i = 0; i < firstDayOffset; i++) cells.push(null);
  for (let d = 1; d <= totalDays; d++) {
    const mm = String(month + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    cells.push({ dayNum: d, dateStr: `${year}-${mm}-${dd}` });
  }

  return (
    <div className="rounded-xl border border-[var(--line)] bg-slate-50/80 dark:bg-slate-900/90 p-3 text-xs space-y-2.5 animate-modal">
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={!canGoPrev}
          onClick={() => shiftMonth(-1)}
          className="rounded-lg border border-[var(--line)] bg-white dark:bg-slate-800 px-2 py-1 font-bold text-[var(--ink)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Bulan sebelumnya"
        >
          ←
        </button>
        <p className="font-bold text-[var(--ink)] capitalize">{monthLabel}</p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          className="rounded-lg border border-[var(--line)] bg-white dark:bg-slate-800 px-2 py-1 font-bold text-[var(--ink)] cursor-pointer"
          aria-label="Bulan berikutnya"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[var(--muted)]">
        {DAYS_HEADER.map((h) => (
          <span key={h}>{h}</span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {cells.map((cell, idx) => {
          if (!cell) return <span key={`empty-${idx}`} />;
          const isPast = cell.dateStr < todayStr;
          const booked = isDateBooked(cell.dateStr);
          const isEdge = cell.dateStr === startDate || cell.dateStr === endDate;
          const inRange = cell.dateStr > startDate && cell.dateStr < endDate;
          const disabled = isPast || booked;

          return (
            <button
              key={cell.dateStr}
              type="button"
              disabled={disabled}
              onClick={() => handleDayClick(cell.dateStr)}
              className={`h-7 rounded-lg text-[11px] transition ${
                booked
                  ? "bg-rose-100 dark:bg-rose-950/60 text-rose-500 line-through cursor-not-allowed"
                  : isPast
                  ? "text-slate-300 dark:text-slate-700 cursor-not-allowed"
                  : isEdge
                  ? "bg-[var(--accent)] text-white font-bold shadow-2xs cursor-pointer"
                  : inRange
                  ? "bg-teal-100/80 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 font-semibold cursor-pointer"
                  : "bg-white dark:bg-slate-800 text-[var(--ink)] hover:border-[var(--accent)] border border-transparent hover:scale-105 cursor-pointer"
              }`}
            >
              {cell.dayNum}
            </button>
          );
        })}
      </div>

      {hint && <p className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">{hint}</p>}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[var(--line)]/70 text-[10px] text-[var(--muted)]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded bg-[var(--accent)]" /> Dipilih
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded bg-rose-200 dark:bg-rose-900" /> Terisi
          </span>
        </div>
        <span>{pickingEnd ? "Pilih tanggal selesai" : "Klik tanggal mulai"}</span>
      </div>
    </div>
  );
}
