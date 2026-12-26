import { Suspense } from "react";
import Link from "next/link";
import { Prisma } from "@prisma/client";
import { CatalogFilters } from "@/components/CatalogFilters";
import { CatalogGridWithCompare } from "@/components/CatalogGridWithCompare";
import { CatalogFilterSkeleton } from "@/components/Skeletons";
import { prisma } from "@/lib/prisma";
import { expireOverdueRentals } from "@/lib/rental-lifecycle";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Katalog Gadget — Grent",
  description: "Daftar unit laptop, MacBook, smartphone, dan tablet siap sewa harian, mingguan, dan bulanan.",
};

type SearchParams = Promise<{
  category?: string;
  q?: string;
  available?: string;
  sort?: string;
}>;

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const category = params.category?.trim() || "";
  const q = params.q?.trim() || "";
  const availableOnly = params.available === "1";
  const sort = params.sort?.trim() || "price_desc";

  const where: Prisma.GadgetWhereInput = {
    isActive: true,
  };

  if (category === "Lainnya" || category === "Aksesoris") {
    where.category = {
      notIn: ["Laptop", "Smartphone", "Tablet"],
    };
  } else if (category) {
    where.category = category;
  }

  if (availableOnly) {
    where.stock = { gt: 0 };
  }

  const orderBy: Prisma.GadgetOrderByWithRelationInput =
    sort === "price_asc"
      ? { dailyPrice: "asc" }
      : sort === "stock_desc"
      ? { stock: "desc" }
      : sort === "name_asc"
      ? { model: "asc" }
      : { dailyPrice: "desc" };

  await expireOverdueRentals();

  const rawGadgets = await prisma.gadget.findMany({
    where,
    orderBy,
  });

  // Saring teks di JS agar pencarian selalu case-insensitive di SQLite maupun PostgreSQL
  const qLower = q.toLowerCase();
  const gadgets = qLower
    ? rawGadgets.filter(
        (g) =>
          g.model.toLowerCase().includes(qLower) ||
          g.color.toLowerCase().includes(qLower) ||
          g.storage.toLowerCase().includes(qLower) ||
          g.category.toLowerCase().includes(qLower)
      )
    : rawGadgets;

  return (
    <div className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 animate-fade-up">
      {/* Header Bar Rapi 1 Baris dengan Tombol Back di Kiri */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-bold text-[var(--muted)] shadow-2xs hover:text-[var(--ink)] hover:bg-slate-50 dark:hover:bg-slate-700 transition"
        >
          ← Kembali ke beranda
        </Link>
        <p className="text-xs font-medium text-[var(--muted)] hidden sm:block">
          Eksplorasi unit laptop, iPhone, dan tablet resmi siap pakai
        </p>
      </div>

      {/* Header Katalog */}
      <div className="mb-5 sm:mb-6 rounded-2xl sm:rounded-3xl border border-[var(--line)] bg-white/85 dark:bg-[var(--surface)] backdrop-blur-sm p-4 sm:p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)] mb-1.5">
            Katalog Lengkap
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
            Pilihan Unit Gadget Siap Pakai
          </h1>
          <p className="mt-2 text-xs sm:text-sm text-[var(--muted)] max-w-2xl leading-relaxed">
            Tersedia Laptop kerja, MacBook Pro/Air, Smartphone flagship (iPhone &amp; Samsung), dan iPad. Unit bersih, bergaransi, dan bisa langsung disewa harian, mingguan, maupun bulanan.
          </p>
        </div>
      </div>

      {/* Filter Katalog (1 Listbox Kategori & Tanpa Min/Max) */}
      <Suspense fallback={<CatalogFilterSkeleton />}>
        <CatalogFilters resultCount={gadgets.length} />
      </Suspense>

      {/* Grid Unit */}
      {gadgets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--line)] bg-[var(--surface)] px-6 py-16 text-center">
          <p className="text-base font-semibold text-[var(--ink)]">Tidak ada gadget yang sesuai.</p>
          <p className="mt-1 text-sm text-[var(--muted)]">Coba ganti kata kunci atau pilih opsi kategori lain.</p>
          <div className="mt-5">
            <Link
              href="/katalog"
              className="btn-sheen inline-block bg-[var(--cta)] px-4 py-2 text-xs font-semibold text-white rounded-lg hover:bg-[var(--accent)]"
            >
              Reset Semua Filter
            </Link>
          </div>
        </div>
      ) : (
        <CatalogGridWithCompare gadgets={gadgets} />
      )}
    </div>
  );
}
