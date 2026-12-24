import Link from "next/link";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { FaqSection } from "@/components/FaqSection";
import { ScrollReveal } from "@/components/ScrollReveal";

export const metadata = {
  title: "Cara Sewa & Syarat — Grent",
  description:
    "Panduan langkah penyewaan gadget di Grent, persyaratan jaminan KTP & deposit, serta pertanyaan yang sering diajukan.",
};

export default function CaraSewaPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 space-y-8 animate-fade-up">
      {/* Header Halaman Cara Sewa */}
      <section className="rounded-3xl border border-[var(--line)] bg-white/85 backdrop-blur-sm p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-block rounded-md bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Panduan Penyewa
            </span>
            <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-[var(--ink)]">
              Cara Sewa &amp; Persyaratan di Grent
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
              Proses pemesanan cepat, syarat jelas, dan deposit kembali penuh setelah unit dikembalikan dalam kondisi baik.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/katalog"
              className="btn-sheen rounded-xl bg-[var(--cta)] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[var(--accent)]"
            >
              Buka Katalog →
            </Link>
            <Link
              href="/promo"
              className="btn-tactile rounded-xl border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-bold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
            >
              Cek Promo
            </Link>
          </div>
        </div>
      </section>

      <HowItWorksSection />

      <ScrollReveal>
        <FaqSection />
      </ScrollReveal>
    </div>
  );
}
