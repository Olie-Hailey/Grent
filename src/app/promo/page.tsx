import Link from "next/link";
import { ScrollReveal } from "@/components/ScrollReveal";
import { PromoCalendarWidget } from "@/components/PromoCalendarWidget";
import { PromoAdBanner } from "@/components/PromoAdBanner";

export const metadata = {
  title: "Promo & Paket Sewa Hemat — Grent",
  description:
    "Kalender jadwal promo Grent zona WIB, banner iklan promo terbaru, dan perbandingan paket durasi sewa harian, mingguan, serta bulanan.",
};

const durationComparisons = [
  {
    name: "Harian",
    duration: "1 – 6 hari",
    discount: "Tarif normal",
    benefit: "Cocok untuk presentasi, tugas singkat, atau acara akhir pekan.",
  },
  {
    name: "Mingguan",
    duration: "7 – 29 hari",
    discount: "Hemat ~15%",
    benefit: "Otomatis diterapkan saat checkout, pas untuk proyek atau liburan.",
  },
  {
    name: "Bulanan",
    duration: "30+ hari",
    discount: "Hemat s/d 35%",
    benefit: "Paling ekonomis untuk WFH, magang, atau operasional kantor.",
  },
];

export default function PromoPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 space-y-6 sm:space-y-8 animate-fade-up">
      <h1 className="sr-only">Promo dan Paket Sewa Hemat Grent</h1>

      {/* Kalender & Jam Jadwal Promo (WIB) */}
      <PromoCalendarWidget />

      {/* Slot Banner Iklan Promo (Rotasi 1 Menit, Rasio Adaptif) */}
      <PromoAdBanner />

      {/* Perbandingan Paket Durasi */}
      <ScrollReveal>
        <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
          <div className="mb-8 max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Skema Tarif
            </p>
            <h2 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
              Perbandingan Paket Durasi
            </h2>
            <p className="mt-2 text-sm text-[var(--muted)]">
              Semakin lama durasi sewa, semakin ringan biaya per harinya.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {durationComparisons.map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-[var(--line)] bg-slate-50/70 p-5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)]">
                    {item.name}
                  </h3>
                  <span className="rounded-md bg-emerald-50 border border-emerald-200/70 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                    {item.discount}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[var(--accent)]">
                  Durasi: {item.duration}
                </p>
                <p className="text-xs leading-relaxed text-[var(--muted)]">
                  {item.benefit}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/katalog"
              className="btn-sheen rounded-xl bg-[var(--cta)] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[var(--accent)]"
            >
              Pilih Gadget Sekarang →
            </Link>
            <Link
              href="/cara-sewa"
              className="btn-tactile rounded-xl border border-[var(--line)] bg-white px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Pelajari Cara Sewa &amp; Syarat
            </Link>
          </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
