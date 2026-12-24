"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { RentalStepVisual } from "@/components/RentalStepVisual";
import { RENTAL_STEPS as STEPS } from "@/lib/rental-steps";

export function RentalStepsSlideshow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(false);

  const total = STEPS.length;
  const current = STEPS[activeIndex];
  const progressPercent = ((activeIndex + 1) / total) * 100;

  useEffect(() => {
    if (!isAutoPlay) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= total - 1) {
          setIsAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 4500);
    return () => clearInterval(timer);
  }, [isAutoPlay, total]);

  function goTo(index: number) {
    setIsAutoPlay(false);
    setActiveIndex(Math.max(0, Math.min(total - 1, index)));
  }

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    }
  }

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Panduan langkah cara sewa gadget"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-8 lg:p-10 shadow-[0_4px_24px_rgba(15,23,42,0.03)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
    >
      <div className="mb-6 text-center max-w-xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
          Alur Pemesanan
        </p>
        <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          Cara Sewa Gadget di Grent
        </h2>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Geser langkah satu per satu untuk memahami proses sewa dari awal sampai selesai.
        </p>
      </div>

      {/* Navigasi Langkah + Progress Bar */}
      <div className="mb-6 space-y-2.5">
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {STEPS.map((step, idx) => {
            const isActive = idx === activeIndex;
            const isPassed = idx < activeIndex;
            return (
              <button
                key={step.num}
                type="button"
                aria-current={isActive ? "step" : undefined}
                onClick={() => goTo(idx)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? "border-[var(--cta)] bg-[var(--cta)] text-white shadow-xs"
                    : isPassed
                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/40 dark:text-emerald-300"
                    : "border-[var(--line)] bg-slate-50/70 text-[var(--muted)] hover:text-[var(--ink)] hover:border-slate-300 dark:bg-slate-900/60"
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/20 text-[11px] font-black">
                  {step.num}
                </span>
                <span className="whitespace-nowrap">{step.shortTitle}</span>
              </button>
            );
          })}
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-[var(--accent)] transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Isi Slide Aktif */}
      <div
        key={activeIndex}
        className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center animate-fade-up min-h-[260px]"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span
              aria-live="polite"
              className="rounded-md bg-[var(--cta)] px-2.5 py-0.5 text-[11px] font-bold text-white"
            >
              Langkah {current.num} dari {total}
            </span>
            <span className="rounded-md bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800/70 dark:text-emerald-300">
              {current.badge}
            </span>
          </div>

          <h3 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
            {current.title}
          </h3>
          <p className="text-sm leading-relaxed text-[var(--muted)]">{current.desc}</p>

          <ul className="space-y-2 text-xs sm:text-sm text-[var(--ink)]">
            {current.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="rounded-xl border border-emerald-200/70 bg-emerald-50/50 dark:border-emerald-900/60 dark:bg-emerald-950/25 px-3.5 py-2.5 text-xs text-[var(--ink)]">
            <strong className="text-emerald-800 dark:text-emerald-300">Tips: </strong>
            <span className="text-[var(--muted)]">{current.tip}</span>
          </div>
        </div>

        <RentalStepVisual stepIndex={activeIndex} />
      </div>

      {/* Bar Kontrol Slide */}
      <div className="mt-7 flex flex-col gap-4 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          disabled={activeIndex === 0}
          onClick={() => goTo(activeIndex - 1)}
          className="btn-tactile rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-4 py-2.5 text-xs font-bold text-[var(--ink)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          ← Sebelumnya
        </button>

        <div className="flex items-center justify-center gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Pilih nomor langkah">
            {STEPS.map((step, idx) => (
              <button
                key={step.num}
                type="button"
                aria-label={`Ke langkah ${step.num}: ${step.shortTitle}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                onClick={() => goTo(idx)}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? "w-6 bg-[var(--accent)]"
                    : "w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!isAutoPlay && activeIndex === total - 1) setActiveIndex(0);
              setIsAutoPlay((prev) => !prev);
            }}
            className="rounded-lg border border-[var(--line)] bg-slate-50 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
          >
            {isAutoPlay ? "Jeda" : "Putar Otomatis"}
          </button>
        </div>

        {activeIndex < total - 1 ? (
          <button
            type="button"
            onClick={() => goTo(activeIndex + 1)}
            className="btn-sheen rounded-xl bg-[var(--cta)] px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[var(--accent)] cursor-pointer"
          >
            Selanjutnya →
          </button>
        ) : (
          <Link
            href="/katalog"
            className="btn-sheen rounded-xl bg-[var(--cta)] px-5 py-2.5 text-center text-xs font-bold text-white shadow-sm hover:bg-[var(--accent)]"
          >
            Mulai Sewa di Katalog →
          </Link>
        )}
      </div>
    </section>
  );
}
