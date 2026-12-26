"use client";

import Link from "next/link";
import { createPortal } from "react-dom";
import { useToast } from "@/components/ToastProvider";
import { useEscapeKey } from "@/lib/use-escape-key";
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
  promo: PromoEvent | null;
  dateStr: string;
  now: WibNow;
  onClose: () => void;
};

export function PromoDetailModal({ promo, dateStr, now, onClose }: Props) {
  const { showToast } = useToast();
  useEscapeKey(Boolean(promo), onClose);

  if (!promo || typeof document === "undefined") return null;

  const statusInfo = getPromoTimeStatus(dateStr, promo, now);

  async function handleCopyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Kode promo ${code} disalin`, "success");
    } catch {
      showToast("Gagal menyalin kode promo", "error");
    }
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Detail dan syarat ketentuan promo"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
    >
      <div className="animate-modal w-full max-w-lg rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3 border-b border-[var(--line)] pb-3.5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${ACCENT_BADGE[promo.accent]}`}
              >
                {promo.badge}
              </span>
              <span className="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--ink)]">
                {promo.startTime} – {promo.endTime} WIB
              </span>
            </div>
            <h3 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-[var(--ink)]">
              {promo.title}
            </h3>
            <p className="text-[11px] text-[var(--muted)]">
              Jadwal: {formatDateLabelId(dateStr)}
            </p>
          </div>
          <button
            type="button"
            aria-label="Tutup detail promo"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {statusInfo.countdown && (
          <div className="rounded-xl border border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/35 px-3.5 py-2 text-xs font-mono font-bold text-rose-600 dark:text-rose-400">
            {statusInfo.countdown}
          </div>
        )}

        <div className="space-y-1.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
            Detail Promo
          </h4>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--ink)]">
            {promo.description}
          </p>
        </div>

        {promo.code && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--line)] bg-slate-50/80 dark:bg-slate-900/60 px-3.5 py-2.5">
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                Kode Catatan Promo
              </span>
              <code className="font-mono text-sm font-black text-[var(--ink)]">
                {promo.code}
              </code>
            </div>
            <button
              type="button"
              onClick={() => handleCopyCode(promo.code!)}
              className="rounded-lg border border-[var(--line)] bg-white dark:bg-slate-800 px-3 py-1.5 text-[11px] font-bold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              Salin Kode
            </button>
          </div>
        )}

        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--muted)]">
            Syarat &amp; Ketentuan Promo
          </h4>
          <ul className="space-y-1.5 text-xs text-[var(--ink)]">
            {promo.terms.map((term) => (
              <li key={term} className="flex items-start gap-2">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <svg className="h-2.5 w-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span className="leading-relaxed text-[var(--muted)]">{term}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[var(--line)] pt-3.5">
          <button
            type="button"
            onClick={onClose}
            className="btn-tactile rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            Tutup
          </button>
          <Link
            href="/katalog"
            className="btn-sheen rounded-xl bg-[var(--cta)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--accent)]"
          >
            Lanjut ke Katalog →
          </Link>
        </div>
      </div>
    </div>,
    document.body
  );
}
