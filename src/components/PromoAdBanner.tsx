"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import {
  PROMO_AD_INTERVAL_MS,
  PROMO_AD_SLIDES,
  type PromoAdSlide,
} from "@/lib/promo-ads";

export function PromoAdBanner({
  slides = PROMO_AD_SLIDES,
}: {
  slides?: PromoAdSlide[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = slides.length;

  useEffect(() => {
    if (total <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, PROMO_AD_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [activeIndex, total]);

  if (total === 0) return null;

  const current = slides[activeIndex];
  const desktopSrc = current.desktopImageUrl || current.imageUrl || current.mobileImageUrl;
  const mobileSrc = current.mobileImageUrl || current.imageUrl || current.desktopImageUrl;
  const hasImage = Boolean(desktopSrc && mobileSrc);

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % total);
  }

  const content = hasImage ? (
    <div className="w-full aspect-[3/4] md:aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--line)] bg-slate-100 dark:bg-slate-800">
      <picture key={current.id} className="block h-full w-full">
        {desktopSrc && <source media="(min-width: 768px)" srcSet={desktopSrc} />}
        <img
          src={mobileSrc}
          alt={current.title}
          className="h-full w-full object-cover animate-fade-up"
        />
      </picture>
    </div>
  ) : (
    <div
      key={current.id}
      className="animate-fade-up flex w-full aspect-[3/4] md:aspect-[16/9] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--line)] bg-gradient-to-br from-slate-50 via-white to-emerald-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-emerald-950/25 p-6 sm:p-10 text-center space-y-2.5"
    >
      <span className="rounded-md border border-emerald-200/80 bg-emerald-50 dark:border-emerald-800/70 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
        {current.tag}
      </span>
      <h2 className="font-[family-name:var(--font-display)] text-xl sm:text-2xl font-extrabold text-[var(--ink)]">
        {current.title}
      </h2>
      <p className="max-w-md text-xs sm:text-sm text-[var(--muted)]">
        {current.subtitle}
      </p>
      <span className="mt-1 inline-block rounded-full border border-[var(--line)] bg-white dark:bg-slate-800 px-3 py-1 text-[11px] font-semibold text-[var(--muted)]">
        Siap diisi gambar iklan · 16:9 (Laptop) · 3:4 (HP)
      </span>
    </div>
  );

  return (
    <section
      role="region"
      aria-roledescription="carousel"
      aria-label="Banner iklan promo Grent"
      className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6 shadow-[0_4px_24px_rgba(15,23,42,0.03)] space-y-3.5"
    >
      <div className="relative">
        {current.action === "whatsapp" && hasImage ? (
          <WhatsAppButton
            className="block w-full text-left cursor-pointer"
            ariaLabel={current.title}
          >
            {content}
          </WhatsAppButton>
        ) : current.href && hasImage ? (
          <Link href={current.href} className="block">
            {content}
          </Link>
        ) : (
          content
        )}

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label="Iklan sebelumnya"
              onClick={goPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-white/90 dark:bg-slate-900/90 text-xs font-bold text-[var(--ink)] shadow-sm hover:border-[var(--accent)] cursor-pointer"
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Iklan berikutnya"
              onClick={goNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line)] bg-white/90 dark:bg-slate-900/90 text-xs font-bold text-[var(--ink)] shadow-sm hover:border-[var(--accent)] cursor-pointer"
            >
              →
            </button>
          </>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-[var(--muted)]">
        <div className="flex items-center gap-1.5" role="group" aria-label="Pilih slide iklan">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Tampilkan ${slide.title}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              onClick={() => setActiveIndex(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                idx === activeIndex
                  ? "w-6 bg-[var(--cta)]"
                  : "w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700"
              }`}
            />
          ))}
        </div>

        <span className="font-medium">Berganti otomatis tiap 1 menit</span>
      </div>
    </section>
  );
}
