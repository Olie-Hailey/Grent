import Link from "next/link";
import { PhoneCard } from "@/components/PhoneCard";
import { UseCasesSection } from "@/components/UseCasesSection";
import { StoreLocationSection } from "@/components/StoreLocationSection";
import { ActiveRentalNote } from "@/components/ActiveRentalNote";
import { ScrollReveal } from "@/components/ScrollReveal";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  // Ambil beberapa gadget terpopuler untuk preview di beranda
  const [featuredGadgets, totalGadgets] = await Promise.all([
    prisma.gadget.findMany({
      where: { isActive: true },
      take: 3,
      orderBy: { dailyPrice: "desc" },
    }),
    prisma.gadget.count({ where: { isActive: true } }),
  ]);

  return (
    <div className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 space-y-8 sm:space-y-10 animate-fade-up">
      {/* 1. Hero Section */}
      <section className="rounded-2xl sm:rounded-3xl border border-[var(--line)] bg-white/85 backdrop-blur-sm p-4 sm:p-8 lg:p-9 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3.5 py-1 text-xs font-semibold text-emerald-900 mb-3.5">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Grent · Sewa Gadget Siap Pakai di Depok &amp; Jabodetabek</span>
            </div>

            <h1 className="font-[family-name:var(--font-display)] text-3xl sm:text-4xl lg:text-[42px] xl:text-[46px] font-extrabold tracking-tight text-[var(--ink)] leading-[1.12]">
              Sewa Gadget Cepat, Hemat &amp; Tanpa Ribet.
            </h1>

            <p className="mt-3.5 text-sm sm:text-base leading-relaxed text-[var(--muted)] max-w-xl">
              Butuh laptop untuk kerja, iPhone untuk liburan, atau tablet untuk presentasi? Grent menyediakan unit terawat dan siap pakai dengan tarif harian, mingguan, maupun bulanan.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                href="/katalog"
                className="btn-sheen group inline-flex w-full sm:w-auto justify-center items-center gap-1.5 rounded-xl bg-[var(--cta)] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[var(--accent)]"
              >
                <span>Buka Katalog Gadget</span>
                <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
              </Link>
              <WhatsAppButton
                message="Halo Admin Grent, saya ingin konsultasi sewa gadget."
                className="btn-tactile w-full sm:w-auto text-center justify-center rounded-xl border border-[var(--line)] bg-white px-5 py-3 text-sm font-bold text-[var(--ink)] shadow-2xs hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
              >
                Chat CS WhatsApp
              </WhatsAppButton>
            </div>

            {/* Trust Points */}
            <div className="mt-6 flex flex-wrap items-center gap-4 sm:gap-5 text-xs font-medium text-[var(--muted)]">
              <span className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-[10px] text-emerald-700 font-bold">✓</span>
                Unit Bersih &amp; Terawat
              </span>
              <span className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-[10px] text-emerald-700 font-bold">✓</span>
                Syarat Jaminan Mudah
              </span>
              <span className="flex items-center gap-1.5">
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-[10px] text-emerald-700 font-bold">✓</span>
                Bisa Diantar ke Lokasi
              </span>
            </div>
          </div>

          {/* Quick Highlight Card */}
          <div className="rounded-2xl border border-[var(--line)] bg-slate-50/70 p-5 shadow-xs space-y-3.5">
            <div className="border-b border-[var(--line)] pb-3">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
                Layanan Terpercaya
              </span>
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)] mt-0.5">
                Kenapa Memilih Grent?
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="rounded-xl border border-[var(--line)] bg-white p-3 shadow-2xs">
                <p className="text-xl font-extrabold text-[var(--ink)]">Grade A</p>
                <p className="text-[11px] font-medium text-[var(--muted)] mt-0.5">Unit Lolos QC &amp; Cek Fisik</p>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-white p-3 shadow-2xs">
                <p className="text-xl font-extrabold text-emerald-600">10 Menit</p>
                <p className="text-[11px] font-medium text-[var(--muted)] mt-0.5">Proses Serah Terima</p>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-white p-3 shadow-2xs">
                <p className="text-xl font-extrabold text-[var(--ink)]">{totalGadgets}+ Unit</p>
                <p className="text-[11px] font-medium text-[var(--muted)] mt-0.5">Gadget Tersedia</p>
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-white p-3 shadow-2xs">
                <p className="text-xl font-extrabold text-indigo-600">100%</p>
                <p className="text-[11px] font-medium text-[var(--muted)] mt-0.5">Deposit Kembali Utuh</p>
              </div>
            </div>

            <div className="pt-0.5">
              <Link
                href="/katalog"
                className="btn-tactile block rounded-xl text-center bg-white dark:bg-slate-900 border border-[var(--line)] py-2.5 text-xs font-bold text-[var(--ink)] hover:bg-[var(--cta)] hover:text-white hover:border-[var(--cta)]"
              >
                Cek Ketersediaan Unit Hari Ini →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Note Status Rental Aktif Pelanggan */}
      <ActiveRentalNote />

      {/* 2. Section Kategori Gadget Populer */}
      <ScrollReveal>
        <section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Pilihan Perangkat
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">
              Kategori Gadget
            </h2>
          </div>
          <Link
            href="/katalog"
            className="text-xs sm:text-sm font-bold text-[var(--muted)] hover:text-[var(--accent)] transition"
          >
            Buka Katalog Lengkap →
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/katalog?category=Laptop"
            className="card-hover group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xs"
          >
            <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 rounded-lg mb-3 inline-block">
              Laptop
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition">
              Laptop &amp; PC
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              MacBook Pro, MacBook Air, ThinkPad, ASUS ROG
            </p>
            <p className="mt-4 text-xs font-bold text-[var(--accent)] inline-flex items-center gap-1">
              <span>Mulai Rp 100.000 /hari</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </p>
          </Link>

          <Link
            href="/katalog?category=Smartphone"
            className="card-hover group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xs"
          >
            <span className="text-[11px] font-bold tracking-wider uppercase text-blue-700 bg-blue-50 border border-blue-200/70 px-2.5 py-1 rounded-lg mb-3 inline-block">
              Smartphone
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition">
              Smartphone Flagship
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              iPhone 16 Pro Max, iPhone 15, Galaxy S24 Ultra
            </p>
            <p className="mt-4 text-xs font-bold text-[var(--accent)] inline-flex items-center gap-1">
              <span>Mulai Rp 85.000 /hari</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </p>
          </Link>

          <Link
            href="/katalog?category=Tablet"
            className="card-hover group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xs"
          >
            <span className="text-[11px] font-bold tracking-wider uppercase text-indigo-700 bg-indigo-50 border border-indigo-200/70 px-2.5 py-1 rounded-lg mb-3 inline-block">
              Tablet
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition">
              Tablet &amp; iPad
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              iPad Pro 11 M4, iPad Air 5 + Apple Pencil
            </p>
            <p className="mt-4 text-xs font-bold text-[var(--accent)] inline-flex items-center gap-1">
              <span>Mulai Rp 90.000 /hari</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </p>
          </Link>

          <Link
            href="/katalog"
            className="card-hover group rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 shadow-2xs"
          >
            <span className="text-[11px] font-bold tracking-wider uppercase text-amber-700 bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-lg mb-3 inline-block">
              Aksesoris
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-lg font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition">
              Aksesoris Tambahan
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)]">
              Charger Fast Charging, Mouse, Dongle HDMI, Case
            </p>
            <p className="mt-4 text-xs font-bold text-[var(--accent)] inline-flex items-center gap-1">
              <span>Tersedia Bersama Unit Utama</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </p>
          </Link>
        </div>
      </section>
      </ScrollReveal>

      {/* 4. Section Preview Gadget Terpopuler */}
      <ScrollReveal>
      <section className="rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
              Paling Banyak Disewa
            </p>
            <h2 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)] mt-1">
              Rekomendasi Gadget Terpopuler
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Unit terfavorit untuk presentasi, konten kreator, dan pekerjaan profesional.
            </p>
          </div>
          <Link
            href="/katalog"
            className="btn-sheen group inline-flex items-center gap-1.5 rounded-xl bg-[var(--cta)] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[var(--accent)]"
          >
            <span>Lihat Semua {totalGadgets} Unit di Katalog</span>
            <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredGadgets.map((gadget, idx) => (
            <PhoneCard key={gadget.id} phone={gadget} index={idx} />
          ))}
        </div>
      </section>
      </ScrollReveal>

      {/* 5. Section Butuh Gadget untuk Kebutuhan Apa? */}
      <ScrollReveal>
        <UseCasesSection />
      </ScrollReveal>

      {/* 4. Section Lokasi Toko & Kontak */}
      <ScrollReveal>
        <div id="lokasi" className="scroll-mt-24">
          <StoreLocationSection />
        </div>
      </ScrollReveal>
    </div>
  );
}
