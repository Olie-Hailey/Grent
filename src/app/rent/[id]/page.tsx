import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingForm } from "@/components/BookingForm";
import { PhoneImage } from "@/components/PhoneImage";
import { prisma } from "@/lib/prisma";
import { formatIDR } from "@/lib/utils";
import { getCustomerSession, getSession } from "@/lib/auth";
import { getCustomerProfileByEmail } from "@/lib/customer-profile";
import { expireOverdueRentals } from "@/lib/rental-lifecycle";

type Props = { params: Promise<{ id: string }> };

export const dynamic = "force-dynamic";

function getBoxInclusions(category?: string | null): string[] {
  const cat = (category || "").toLowerCase();
  if (cat.includes("laptop")) {
    return ["Unit Laptop", "Charger Original", "Kabel Power", "Tas / Sleeve Pelindung"];
  }
  if (cat.includes("tablet")) {
    return ["Unit Tablet", "Charger & Kabel Original", "Case Pelindung"];
  }
  return ["Unit Smartphone", "Kabel Data Original", "Adapter Fast-Charge", "Case Pelindung"];
}

function getSecurityBadge(model: string, category?: string | null): string {
  if (/iphone|ipad|macbook|apple/i.test(model)) {
    return "Bebas iCloud / MDM";
  }
  if ((category || "").toLowerCase().includes("laptop")) {
    return "OS Original & Bebas Lock";
  }
  return "Bebas Akun Google / FRP";
}

export default async function RentPage({ params }: Props) {
  const { id } = await params;
  await expireOverdueRentals();
  const [phone, customer, session, activeBookings] = await Promise.all([
    prisma.gadget.findUnique({ where: { id } }),
    getCustomerSession(),
    getSession(),
    prisma.rental.findMany({
      where: {
        gadgetId: id,
        status: { in: ["PENDING", "APPROVED", "ACTIVE"] },
        endDate: { gte: new Date() },
      },
      select: {
        id: true,
        startDate: true,
        endDate: true,
      },
      orderBy: { startDate: "asc" },
    }),
  ]);

  if (!phone || !phone.isActive) {
    notFound();
  }

  const [profile, memberAccount] = customer
    ? await Promise.all([
        getCustomerProfileByEmail(customer.email),
        prisma.memberAccount.findUnique({
          where: { email: customer.email.trim().toLowerCase() },
          select: { membershipPlan: true, status: true },
        }),
      ])
    : [null, null];

  const activeMembershipPlan =
    customer && memberAccount && memberAccount.status === "ACTIVE"
      ? memberAccount.membershipPlan
      : customer?.membershipPlan;

  const bookedRanges = activeBookings.map((b) => ({
    startDate: b.startDate.toISOString().slice(0, 10),
    endDate: b.endDate.toISOString().slice(0, 10),
  }));

  const weeklyRate =
    phone.weeklyPrice || Math.round(phone.dailyPrice * 7 * 0.85);
  const monthlyRate =
    phone.monthlyPrice || Math.round(phone.dailyPrice * 30 * 0.65);

  return (
    <div className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 animate-fade-up">
      {/* Header Bar Rapi 1 Baris */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/katalog"
          className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white px-3.5 py-2 text-xs font-bold text-[var(--muted)] shadow-2xs hover:text-[var(--ink)] hover:bg-slate-50"
        >
          ← Kembali ke katalog gadget
        </Link>
        <p className="text-xs font-medium text-[var(--muted)] hidden sm:block">
          Pilih tanggal &amp; selesaikan pemesanan dalam 1 halaman
        </p>
      </div>

      <div className="grid gap-5 lg:gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        {/* Kolom Kiri: Detail Gadget Ringkas & Padat */}
        <section className="border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 shadow-[0_4px_20px_rgba(15,23,42,0.03)] rounded-2xl">
          <div className="mb-3.5 overflow-hidden">
            <PhoneImage
              imageUrl={phone.imageUrl}
              alt={phone.model}
              className="h-36 sm:h-40"
              priority
            />
          </div>

          <div className="mb-1.5 flex items-center justify-between">
            <span className="bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-slate-600 rounded-md">
              {phone.category || "Gadget"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/70 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Stok Tersedia: {phone.stock} Unit
            </span>
          </div>

          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)] leading-tight">
            {phone.model}
          </h1>

          <p className="mt-0.5 font-medium text-xs sm:text-sm text-[var(--muted)]">
            {phone.storage} · {phone.color}
          </p>

          <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--muted)] line-clamp-2">
            {phone.description}
          </p>

          {/* Pricing Breakdown Horizontal Compact */}
          <div className="mt-4 rounded-xl border border-[var(--line)] bg-[#f8fafc] p-3 text-xs">
            <p className="font-bold text-[var(--ink)] uppercase tracking-wider text-[10px] mb-2">
              Pilihan Tarif Sewa Fleksibel:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 sm:gap-2">
              <div className="rounded-lg bg-white border border-slate-200/80 px-3 py-2 sm:p-2 flex items-center justify-between sm:block sm:text-center min-w-0">
                <span className="text-[11px] sm:text-[10px] text-[var(--muted)] sm:block">Harian</span>
                <strong className="text-xs sm:text-sm text-[var(--ink)] whitespace-nowrap">{formatIDR(phone.dailyPrice)}</strong>
              </div>
              <div className="rounded-lg bg-emerald-50/70 border border-emerald-200/80 px-3 py-2 sm:p-2 flex items-center justify-between sm:block sm:text-center text-emerald-800 min-w-0">
                <span className="text-[11px] sm:text-[10px] sm:block">Mingguan (-15%)</span>
                <strong className="text-xs sm:text-sm whitespace-nowrap">{formatIDR(weeklyRate)}</strong>
              </div>
              <div className="rounded-lg bg-indigo-50/70 border border-indigo-200/80 px-3 py-2 sm:p-2 flex items-center justify-between sm:block sm:text-center text-indigo-800 min-w-0">
                <span className="text-[11px] sm:text-[10px] sm:block">Bulanan (-35%)</span>
                <strong className="text-xs sm:text-sm whitespace-nowrap">{formatIDR(monthlyRate)}</strong>
              </div>
            </div>
          </div>

          {/* Kondisi Unit & Kelengkapan Box + Jaminan */}
          <div className="mt-3.5 border-t border-[var(--line)] pt-3 space-y-2.5 text-[11px] text-[var(--muted)]">
            <div>
              <p className="font-bold text-[var(--ink)] mb-1.5">Kondisi Unit &amp; Kelengkapan Box:</p>
              <div className="flex flex-wrap gap-1.5 mb-2">
                <span className="rounded-md bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800 px-2 py-0.5 font-semibold text-emerald-800 dark:text-emerald-300">
                  Grade A (Fisik Mulus)
                </span>
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 border border-[var(--line)] px-2 py-0.5 font-semibold text-[var(--ink)]">
                  Battery Health &ge; 90%
                </span>
                <span className="rounded-md bg-slate-100 dark:bg-slate-800 border border-[var(--line)] px-2 py-0.5 font-semibold text-[var(--ink)]">
                  {getSecurityBadge(phone.model, phone.category)}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {getBoxInclusions(phone.category).map((item) => (
                  <span
                    key={item}
                    className="rounded-md bg-slate-50 dark:bg-slate-800/70 border border-[var(--line)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted)]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-2 border-t border-[var(--line)]/60">
              <p className="font-bold text-[var(--ink)] mb-1">Jaminan &amp; Fasilitas Termasuk:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                <p className="flex items-center gap-1.5"><span className="text-emerald-600 font-bold">✓</span> e-KTP asli sebagai jaminan</p>
                <p className="flex items-center gap-1.5"><span className="text-emerald-600 font-bold">✓</span> Deposit kembali 100% utuh</p>
                <p className="flex items-center gap-1.5"><span className="text-emerald-600 font-bold">✓</span> Unit siap pakai &amp; lolos QC</p>
                <p className="flex items-center gap-1.5"><span className="text-emerald-600 font-bold">✓</span> Tersedia antar-jemput kurir</p>
              </div>
            </div>
          </div>
        </section>

        {/* Kolom Kanan: Form Booking */}
        <section>
          <BookingForm
            phone={phone}
            initialCustomer={
              customer
                ? { ...customer, membershipPlan: activeMembershipPlan }
                : null
            }
            initialProfile={profile}
            isAdmin={Boolean(session)}
            bookedRanges={bookedRanges}
          />
        </section>
      </div>
    </div>
  );
}
