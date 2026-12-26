import { redirect } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getCustomerSession } from "@/lib/auth";
import { formatIDR } from "@/lib/utils";
import { PhoneImage } from "@/components/PhoneImage";
import { OrderStatusStepper } from "@/components/OrderStatusStepper";
import { OrderCardActions } from "@/components/OrderCardActions";
import { expireOverdueRentals } from "@/lib/rental-lifecycle";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Pesanan Saya — Grent Gadget Rental",
  description: "Daftar riwayat dan status aktif pemesanan sewa gadget Anda di Grent.",
};

export default async function PesananSayaPage() {
  const customer = await getCustomerSession();

  if (!customer) {
    redirect("/login?next=/pesanan-saya");
  }

  await expireOverdueRentals();

  const rentals = await prisma.rental.findMany({
    where: { customerEmail: customer.email.trim().toLowerCase() },
    include: { gadget: true },
    orderBy: { createdAt: "desc" },
  });

  const activeRentals = rentals.filter(
    (r) => r.status === "ACTIVE" || r.status === "APPROVED" || r.status === "PENDING"
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 animate-fade-up">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl sm:rounded-3xl border border-[var(--line)] bg-white/85 backdrop-blur-sm p-4 sm:p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)] mb-5 sm:mb-6">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-bold text-[var(--ink)]">
            Pesanan &amp; Riwayat Sewa Saya
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] mt-1">
            Pantau status pesanan, sisa masa sewa unit gadget, dan buka kembali invoice digital Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/katalog"
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition"
          >
            + Sewa Gadget Baru
          </Link>
          <Link
            href="/profile"
            className="px-3.5 py-2 border border-[var(--line)] bg-white hover:bg-gray-50 text-slate-700 text-xs font-semibold rounded-xl transition"
          >
            Profil (e-KTP)
          </Link>
        </div>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8 text-xs">
        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-xs">
          <span className="text-[var(--muted)]">Total Pesanan:</span>
          <p className="text-xl sm:text-2xl font-bold text-[var(--ink)] mt-1">{rentals.length} Transaksi</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[var(--line)] shadow-xs">
          <span className="text-emerald-700 font-semibold">Pesanan Aktif:</span>
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 mt-1">{activeRentals.length} Unit</p>
        </div>
        <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-white border border-[var(--line)] shadow-xs">
          <span className="text-[var(--muted)]">Email Akun:</span>
          <p className="text-xs font-bold text-[var(--ink)] truncate mt-1">{customer.email}</p>
        </div>
      </div>

      {/* Empty State jika belum ada pesanan */}
      {rentals.length === 0 ? (
        <div className="p-12 text-center bg-white border border-[var(--line)] rounded-2xl shadow-xs">
          <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400 mb-3 font-bold text-lg">
            G
          </div>
          <h2 className="text-base font-bold text-[var(--ink)]">Belum Ada Riwayat Sewa</h2>
          <p className="text-xs text-[var(--muted)] max-w-md mx-auto mt-1 mb-5 leading-relaxed">
            Anda belum pernah melakukan pemesanan gadget. Jelajahi katalog kami untuk menemukan laptop, smartphone, atau tablet siap pakai untuk kebutuhan Anda.
          </p>
          <Link
            href="/katalog"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-sm transition inline-block"
          >
            Lihat Katalog Gadget Sekarang
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {rentals.map((rental, idx) => {
            const startDate = new Date(rental.startDate);
            const endDate = new Date(rental.endDate);
            const now = new Date();

            // Hitung sisa hari sewa
            const diffMs = endDate.getTime() - now.getTime();
            const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

            let statusLabel = "Menunggu Konfirmasi";
            let statusBadge = "bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800";

            if (rental.status === "APPROVED") {
              statusLabel = "Disetujui / Siap Ambil";
              statusBadge = "bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800";
            } else if (rental.status === "ACTIVE") {
              statusLabel = "Sedang Digunakan";
              statusBadge = "bg-indigo-100 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800";
            } else if (rental.status === "COMPLETED") {
              statusLabel = "Selesai (Sudah Dikembalikan)";
              statusBadge = "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700";
            } else if (rental.status === "CANCELLED") {
              statusLabel = "Dibatalkan";
              statusBadge = "bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800";
            }

            return (
              <div
                key={rental.id}
                style={{ animationDelay: `${Math.min(idx, 6) * 60}ms` }}
                className="bg-white dark:bg-slate-900 border border-[var(--line)] rounded-2xl p-4 sm:p-6 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition animate-card-stagger space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-[var(--line)]/70">
                  <div className="flex items-center gap-3.5">
                    <div className="h-16 w-16 rounded-xl bg-slate-50 dark:bg-slate-800 border border-[var(--line)] flex items-center justify-center overflow-hidden shrink-0">
                      <PhoneImage
                        imageUrl={rental.gadget.imageUrl}
                        alt={rental.gadget.model}
                        className="h-14 object-contain"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                          {rental.gadget.category || "Gadget"}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusBadge}`}>
                          {statusLabel}
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-[var(--ink)] mt-1">
                        {rental.gadget.model}
                      </h3>
                      <p className="text-xs text-[var(--muted)]">
                        {startDate.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} – {endDate.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <span className="text-[11px] text-[var(--muted)]">Total Biaya Sewa:</span>
                    <p className="text-lg font-black text-slate-900 dark:text-white mt-0.5">
                      {formatIDR(rental.totalPrice)}
                    </p>
                    <div className="mt-1">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          rental.paymentStatus === "PAID"
                            ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
                            : "bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                        }`}
                      >
                        {rental.paymentMethod || "CASH"} —{" "}
                        {rental.paymentStatus === "PAID"
                          ? "Lunas"
                          : rental.paymentMethod === "QRIS"
                          ? "Menunggu Pembayaran QRIS"
                          : "Belum Bayar di Kasir"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Stepper 4 Tahap */}
                <OrderStatusStepper status={rental.status} />

                <div className="pt-2 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-[var(--muted)] items-center">
                  <div>
                    <span className="font-semibold text-[var(--ink)] block">Periode Sewa:</span>
                    <p className="mt-0.5">
                      {startDate.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} –{" "}
                      {endDate.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                      Paket: {rental.rentalPackage || "HARIAN"}
                    </p>
                  </div>

                  <div>
                    <span className="font-semibold text-[var(--ink)] block">Metode Serah Terima:</span>
                    <p className="mt-0.5">
                      {rental.deliveryMethod === "DELIVERY"
                        ? `Antar ke Alamat: ${rental.deliveryAddress || "-"}`
                        : "Ambil Sendiri di Toko (Pickup)"}
                    </p>
                    {rental.status === "ACTIVE" && (
                      <p className="mt-1 text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                        {daysLeft > 0 ? `Sisa Waktu Sewa: ${daysLeft} Hari Lagi` : "Masa Sewa Berakhir Hari Ini"}
                      </p>
                    )}
                  </div>

                  <OrderCardActions
                    rentalId={rental.id}
                    rentalModel={rental.gadget.model}
                    status={rental.status}
                    invoiceUrl={`/invoice/${rental.id}`}
                  />
                </div>

                {rental.notes && (
                  <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 italic">
                    Catatan: {rental.notes}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
