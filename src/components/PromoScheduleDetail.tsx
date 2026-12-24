"use client";

import { useState } from "react";
import { PromoDetailModal } from "@/components/PromoDetailModal";
import {
  formatDateLabelId,
  getPromoTimeStatus,
  type PromoAccent,
  type PromoEvent,
  type WibNow,
} from "@/lib/promo-schedule";

const ACCENT_BADGE: Record<PromoAccent, string> = {
  emerald:
    "bg-emerald-50 border-emerald-200/70 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800/70 dark:text-emerald-300",
  indigo:
    "bg-indigo-50 border-indigo-200/70 text-indigo-700 dark:bg-indigo-950/50 dark:border-indigo-800/70 dark:text-indigo-300",
  amber:
    "bg-amber-50 border-amber-200/70 text-amber-700 dark:bg-amber-950/50 dark:border-amber-800/70 dark:text-amber-300",
  purple:
    "bg-purple-50 border-purple-200/70 text-purple-700 dark:bg-purple-950/50 dark:border-purple-800/70 dark:text-purple-300",
};

type Props = {
  selectedDate: string;
  promos: PromoEvent[];
  now: WibNow;
  reminders: string[];
  onToggleReminder: (promo: PromoEvent, dateStr: string) => void;
};

export function PromoScheduleDetail({
  selectedDate,
  promos,
  now,
  reminders,
  onToggleReminder,
}: Props) {
  const [activePromo, setActivePromo] = useState<PromoEvent | null>(null);
  const isToday = selectedDate === now.dateStr;

  return (
    <div className="flex flex-col rounded-2xl border border-[var(--line)] bg-slate-50/70 dark:bg-slate-900/60 p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[var(--line)] pb-2.5">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-[family-name:var(--font-display)] text-sm sm:text-base font-extrabold text-[var(--ink)]">
              {formatDateLabelId(selectedDate)}
            </h3>
            {isToday && (
              <span className="rounded-md bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                Hari Ini
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--muted)]">
            {promos.length > 0
              ? `${promos.length} jadwal promo tersedia (WIB).`
              : "Tidak ada jadwal promo khusus pada tanggal ini."}
          </p>
        </div>
      </div>

      {promos.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--line)] bg-white dark:bg-slate-800/60 p-5 text-center text-xs text-[var(--muted)]">
          Pilih tanggal ber-highlight hijau pada kalender untuk melihat detail promo.
        </div>
      ) : (
        <div className="space-y-2.5 md:max-h-[380px] md:overflow-y-auto md:pr-1">
          {promos.map((promo) => {
            const statusInfo = getPromoTimeStatus(selectedDate, promo, now);
            const reminded = reminders.includes(promo.id);

            return (
              <div
                key={promo.id}
                className={`rounded-xl border bg-white dark:bg-slate-800 p-3.5 shadow-2xs space-y-2.5 transition ${
                  statusInfo.status === "LIVE"
                    ? "border-emerald-400/80 ring-1 ring-emerald-500/15"
                    : "border-[var(--line)]"
                }`}
              >
                <div className="space-y-1.5">
                  <span
                    className={`inline-block rounded-md border px-2 py-0.5 text-[10px] font-bold ${ACCENT_BADGE[promo.accent]}`}
                  >
                    {promo.badge}
                  </span>
                  <h4 className="font-[family-name:var(--font-display)] text-sm sm:text-base font-extrabold text-[var(--ink)]">
                    {promo.title}
                  </h4>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)]/70 pt-2.5">
                  <div className="text-[11px] font-bold">
                    {statusInfo.countdown ? (
                      <span className="font-mono text-rose-600 dark:text-rose-400">
                        {statusInfo.countdown}
                      </span>
                    ) : statusInfo.status === "UPCOMING" ? (
                      <span className="font-mono text-rose-600 dark:text-rose-400">
                        Mulai {promo.startTime} WIB
                      </span>
                    ) : (
                      <span className="text-[var(--muted)]">Promo selesai</span>
                    )}
                  </div>

                  {statusInfo.status === "LIVE" && (
                    <button
                      type="button"
                      onClick={() => setActivePromo(promo)}
                      className="btn-sheen rounded-lg bg-[var(--cta)] px-3.5 py-1.5 text-[11px] font-bold text-white hover:bg-[var(--accent)] cursor-pointer"
                    >
                      Ambil Promo
                    </button>
                  )}

                  {statusInfo.status === "UPCOMING" && (
                    <button
                      type="button"
                      onClick={() => onToggleReminder(promo, selectedDate)}
                      className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        reminded
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                          : "border-[var(--line)] bg-white dark:bg-slate-900 text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      }`}
                    >
                      {reminded ? "Pengingat Aktif" : "Ingatkan Saya"}
                    </button>
                  )}

                  {statusInfo.status === "ENDED" && (
                    <button
                      type="button"
                      onClick={() => setActivePromo(promo)}
                      className="rounded-lg border border-[var(--line)] bg-white dark:bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                    >
                      Lihat S&amp;K
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <PromoDetailModal
        promo={activePromo}
        dateStr={selectedDate}
        now={now}
        onClose={() => setActivePromo(null)}
      />
    </div>
  );
}
