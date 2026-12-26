"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useToast } from "@/components/ToastProvider";
import { AvailabilityCalendar } from "@/components/AvailabilityCalendar";
import { useEscapeKey } from "@/lib/use-escape-key";
import { getMembershipDiscountPercent } from "@/lib/membership";
import { evaluatePromoCode } from "@/lib/promo-schedule";
import {
  RentalPackage,
  applyExtraDiscounts,
  calculateRentalPrice,
  daysBetween,
  formatIDR,
  toDateInputValue,
} from "@/lib/utils";
import type { CustomerProfileData } from "@/lib/customer-profile";

type Phone = {
  id: string;
  model: string;
  category?: string;
  imageEmoji?: string | null;
  storage: string;
  color: string;
  dailyPrice: number;
  weeklyPrice?: number | null;
  monthlyPrice?: number | null;
  stock: number;
};

type Props = {
  phone: Phone;
  initialCustomer?: { name: string; email: string; membershipPlan?: string } | null;
  initialProfile?: CustomerProfileData | null;
  isAdmin?: boolean;
  bookedRanges?: Array<{ startDate: string; endDate: string }>;
};

function addDaysToIso(dateStr: string, addDays: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d + addDays));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BookingForm({
  phone,
  initialCustomer,
  initialProfile,
  isAdmin,
  bookedRanges = [],
}: Props) {
  const { showToast } = useToast();
  const today = toDateInputValue(new Date());
  const tomorrowDate = new Date();
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrow = toDateInputValue(tomorrowDate);

  const [customerUser, setCustomerUser] = useState<{
    name: string;
    email: string;
    membershipPlan?: string;
  } | null>(initialCustomer ?? null);
  const [customerProfile, setCustomerProfile] = useState<CustomerProfileData | null>(
    initialProfile ?? null
  );

  const [customerName, setCustomerName] = useState(
    initialProfile?.name || initialCustomer?.name || ""
  );
  const [customerPhone, setCustomerPhone] = useState(initialProfile?.phone || "");
  const [customerEmail, setCustomerEmail] = useState(
    initialProfile?.email || initialCustomer?.email || ""
  );
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(tomorrow);
  const [rentalPackage, setRentalPackage] = useState<RentalPackage>("HARIAN");
  const [deliveryMethod, setDeliveryMethod] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [deliveryAddress, setDeliveryAddress] = useState(initialProfile?.address || "");
  const [paymentMethod, setPaymentMethod] = useState<"QRIS" | "CASH">("QRIS");
  const [promoCode, setPromoCode] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State untuk Pop-up Ketentuan, Syarat & Denda serta Kalender Ketersediaan
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);

  useEscapeKey(showTermsModal, () => setShowTermsModal(false));

  // Result state
  const [bookingResult, setBookingResult] = useState<{
    id: string;
    totalPrice: number;
    days: number;
    paymentMethod: "QRIS" | "CASH";
  } | null>(null);
  const [qrisPaid, setQrisPaid] = useState(false);
  const [verifyingQris, setVerifyingQris] = useState(false);

  useEffect(() => {
    fetch("/api/auth/customer/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data.customer) {
          setCustomerUser(data.customer);
          setCustomerName((prev) => prev || data.customer.name);
          setCustomerEmail((prev) => prev || data.customer.email);
        }
        if (data.profile) {
          setCustomerProfile(data.profile);
          setCustomerName((prev) => data.profile.name || prev);
          setCustomerPhone((prev) => data.profile.phone || prev);
          setDeliveryAddress((prev) => data.profile.address || prev);
        }
      })
      .catch(() => {});
  }, []);

  const estimate = useMemo(() => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      return null;
    }
    const days = daysBetween(start, end);

    let effectivePkg = rentalPackage;
    if (days >= 30 && rentalPackage === "HARIAN") {
      effectivePkg = "BULANAN";
    } else if (days >= 7 && days < 30 && rentalPackage === "HARIAN") {
      effectivePkg = "MINGGUAN";
    }

    const { total: baseTotal, discountPercent, effectiveDaily } = calculateRentalPrice(
      phone.dailyPrice,
      days,
      effectivePkg,
      phone.weeklyPrice,
      phone.monthlyPrice
    );

    const memberDiscountPercent = getMembershipDiscountPercent(
      customerUser?.membershipPlan
    );
    const promoEval = evaluatePromoCode(promoCode, {
      days,
      startDate,
      rentalPackage: effectivePkg,
    });
    const { memberDiscountAmount, promoDiscountAmount, finalTotal } =
      applyExtraDiscounts(
        baseTotal,
        memberDiscountPercent,
        promoEval.valid ? promoEval.discountPercent : 0
      );

    return {
      days,
      baseTotal,
      total: finalTotal,
      discountPercent,
      memberDiscountPercent,
      memberDiscountAmount,
      promoEval,
      promoDiscountAmount,
      effectiveDaily,
      package: effectivePkg,
    };
  }, [
    startDate,
    endDate,
    rentalPackage,
    promoCode,
    customerUser?.membershipPlan,
    phone.dailyPrice,
    phone.weeklyPrice,
    phone.monthlyPrice,
  ]);

  // Cek apakah rentang tanggal yang dipilih bertumpuk dengan pesanan aktif lain (Ide 4)
  const overlappingBooking = useMemo(() => {
    if (!bookedRanges || bookedRanges.length === 0) return null;
    const reqStart = new Date(startDate);
    const reqEnd = new Date(endDate);
    if (isNaN(reqStart.getTime()) || isNaN(reqEnd.getTime()) || reqEnd <= reqStart) return null;

    const reqStartDay = new Date(reqStart.getFullYear(), reqStart.getMonth(), reqStart.getDate()).getTime();
    const reqEndDay = new Date(reqEnd.getFullYear(), reqEnd.getMonth(), reqEnd.getDate()).getTime();

    for (const b of bookedRanges) {
      const bStart = new Date(b.startDate);
      const bEnd = new Date(b.endDate);
      const bStartDay = new Date(bStart.getFullYear(), bStart.getMonth(), bStart.getDate()).getTime();
      const bEndDay = new Date(bEnd.getFullYear(), bEnd.getMonth(), bEnd.getDate()).getTime();

      if (reqStartDay < bEndDay && reqEndDay > bStartDay) {
        return b;
      }
    }
    return null;
  }, [startDate, endDate, bookedRanges]);

  // Cek apakah customer sudah menyelesaikan profil wajibnya (selaras dengan validasi server)
  const isProfileComplete = Boolean(
    customerProfile?.isCompleted ||
    (customerProfile?.name &&
      customerProfile.name.trim().length >= 2 &&
      customerProfile?.phone &&
      customerProfile.phone.trim().length >= 8 &&
      customerProfile.phone.trim().length <= 20 &&
      customerProfile?.address &&
      customerProfile?.birthInfo &&
      customerProfile?.idCardUrl)
  );

  function handleStartDateChange(nextStart: string) {
    setStartDate(nextStart);
    if (nextStart && (!endDate || endDate <= nextStart)) {
      setEndDate(addDaysToIso(nextStart, 1));
    }
  }

  function handlePackageChange(pkg: RentalPackage) {
    setRentalPackage(pkg);
    if (!startDate) return;
    const currentDays =
      endDate && endDate > startDate
        ? daysBetween(new Date(startDate), new Date(endDate))
        : 0;
    if (pkg === "MINGGUAN" && currentDays < 7) {
      setEndDate(addDaysToIso(startDate, 7));
    } else if (pkg === "BULANAN" && currentDays < 30) {
      setEndDate(addDaysToIso(startDate, 30));
    }
  }

  // 1. Validasi Awal & Buka Pop-up Syarat, Ketentuan & Denda
  function handleInitiateBooking(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!customerUser && !isAdmin) {
      setError("Silakan masuk akun terlebih dahulu.");
      return;
    }

    if (!isAdmin && !isProfileComplete) {
      setError("Profil Anda belum lengkap. Silakan lengkapi data diri dan foto KTP sebelum memesan.");
      return;
    }

    if (!estimate) {
      setError("Pilih tanggal sewa yang valid.");
      return;
    }

    if (overlappingBooking) {
      const bStart = new Date(overlappingBooking.startDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const bEnd = new Date(overlappingBooking.endDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      setError(`Jadwal sewa bertabrakan: Unit ini telah terisi pesanan lain pada periode ${bStart} s.d. ${bEnd}. Silakan pilih tanggal lain.`);
      return;
    }

    if (deliveryMethod === "DELIVERY" && !deliveryAddress.trim()) {
      setError("Silakan isi alamat lengkap untuk layanan pengantaran.");
      return;
    }

    if (promoCode.trim() && !estimate.promoEval.valid) {
      setError(estimate.promoEval.error || "Kode promo tidak valid.");
      return;
    }

    // Buka Pop-up Modal Ketentuan & Denda
    setAgreeTerms(false);
    setShowTermsModal(true);
  }

  // 2. Eksekusi Order Setelah Customer Menyetujui Ketentuan & Denda
  async function executeBookingOrder() {
    if (!agreeTerms) {
      setError("Anda wajib mencentang persetujuan syarat, ketentuan, dan denda peminjaman.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/rentals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gadgetId: phone.id,
          phoneId: phone.id,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          customerEmail: customerEmail.trim(),
          startDate,
          endDate,
          rentalPackage: estimate?.package || rentalPackage,
          deliveryMethod,
          deliveryAddress: deliveryMethod === "DELIVERY" ? deliveryAddress.trim() : null,
          paymentMethod,
          promoCode: promoCode.trim() || undefined,
          notes: notes || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Booking gagal");
      }

      setBookingResult({
        id: data.id,
        totalPrice: data.totalPrice,
        days: estimate ? estimate.days : 1,
        paymentMethod,
      });

      setShowTermsModal(false);
      showToast(`Booking ${phone.model} berhasil dicatat!`, "success");

      // Simpan catatan sewa aktif di localStorage
      try {
        const rentalData = {
          id: data.id,
          gadgetModel: phone.model,
          category: phone.category || "Gadget",
          storage: phone.storage,
          color: phone.color,
          startDate,
          endDate,
          totalPrice: data.totalPrice,
          customerName: customerName.trim(),
          createdAt: data.createdAt || new Date().toISOString(),
        };
        localStorage.setItem("grent_active_rental", JSON.stringify(rentalData));
        window.dispatchEvent(new Event("grent_rental_updated"));
      } catch {
        // fallback silent
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat memproses booking");
      setShowTermsModal(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmQrisPayment() {
    if (!bookingResult) return;
    setVerifyingQris(true);
    try {
      const res = await fetch(`/api/rentals/${bookingResult.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm_qris_payment" }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memverifikasi pembayaran QRIS");
      }
      setQrisPaid(true);
      showToast("Pembayaran QRIS berhasil diverifikasi! Status: Lunas", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal konfirmasi pembayaran", "error");
    } finally {
      setVerifyingQris(false);
    }
  }

  // ================= TAMPILAN SETELAH BOOKING BERHASIL =================
  if (bookingResult) {
    return (
      <div className="border border-emerald-500/40 bg-white p-4 sm:p-5 shadow-lg rounded-2xl space-y-4 animate-fade-up">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  className="animate-check-draw"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                Pesanan Berhasil Dicatat
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--ink)] mt-0.5 leading-tight">
                Booking {phone.model} Sukses!
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                ID: <strong className="font-mono text-[var(--ink)]">{bookingResult.id}</strong> · Batas Ambil: 24 Jam
              </p>
            </div>
          </div>
        </div>

        {/* ALUR 1: Jika Pelanggan Memilih QRIS */}
        {bookingResult.paymentMethod === "QRIS" && (
          <div className="rounded-2xl border border-[var(--line)] bg-[#f8fafc] dark:bg-slate-900 p-4 space-y-3.5">
            <div className="flex items-center justify-between border-b border-gray-200/80 dark:border-slate-800 pb-2.5">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--muted)]">Metode Pembayaran</span>
                <p className="font-bold text-xs sm:text-sm text-[var(--ink)]">QRIS Instan Resmi Grent</p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 bg-blue-100 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 rounded-md">
                Kadaluarsa: 24 Jam
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 justify-center py-1">
              <div data-light-surface="true" className="flex flex-col items-center bg-white p-2.5 rounded-xl border border-gray-200 shadow-xs shrink-0">
                <div className="h-32 w-32 bg-white flex items-center justify-center border-2 border-gray-800 rounded-lg p-1.5">
                  <svg className="w-full h-full text-slate-900" viewBox="0 0 100 100" fill="currentColor">
                    <path d="M0,0 h30 v30 h-30 z M10,10 h10 v10 h-10 z M70,0 h30 v30 h-30 z M80,10 h10 v10 h-10 z M0,70 h30 v30 h-30 z M10,80 h10 v10 h-10 z M40,10 h10 v10 h-10 z M50,20 h10 v10 h-10 z M10,40 h10 v10 h-10 z M30,40 h20 v20 h-20 z M70,40 h10 v10 h-10 z M80,50 h20 v10 h-20 z M40,70 h10 v20 h-10 z M60,70 h20 v10 h-20 z M80,80 h20 v20 h-20 z M60,90 h10 v10 h-10 z" />
                  </svg>
                </div>
                <span className="text-[9px] font-bold text-gray-500 mt-1 uppercase tracking-widest">QRIS GRENT GADGET</span>
              </div>

              <div className="text-center sm:text-left space-y-1">
                <p className="text-xs text-[var(--muted)]">Total yang harus dibayar:</p>
                <p className="text-2xl font-black text-emerald-700 dark:text-emerald-400">{formatIDR(bookingResult.totalPrice)}</p>
                <p className="text-[11px] text-[var(--muted)] max-w-xs leading-relaxed">
                  Buka aplikasi m-Banking (BCA, Mandiri, BRI, BNI) atau e-Wallet (GoPay, OVO, ShopeePay, Dana) lalu scan kode QR di samping.
                </p>
              </div>
            </div>

            {!qrisPaid ? (
              <button
                type="button"
                onClick={handleConfirmQrisPayment}
                disabled={verifyingQris}
                className="btn-sheen w-full rounded-xl bg-emerald-600 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
              >
                {verifyingQris ? "Memverifikasi..." : "Saya Sudah Menyelesaikan Pembayaran QRIS"}
              </button>
            ) : (
              <div className="space-y-2.5 pt-1">
                <div className="rounded-xl bg-emerald-100/90 border border-emerald-300 p-2.5 text-center text-xs font-bold text-emerald-800">
                  Pembayaran Berhasil Diverifikasi! Status: Lunas
                </div>
                <Link
                  href={`/invoice/${bookingResult.id}`}
                  className="btn-sheen block text-center w-full rounded-xl bg-[var(--cta)] py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[var(--accent)]"
                >
                  Buka &amp; Cetak Lembar Invoice Resmi →
                </Link>
              </div>
            )}
          </div>
        )}

        {/* ALUR 2: Jika Pelanggan Memilih CASH */}
        {bookingResult.paymentMethod === "CASH" && (
          <div className="rounded-2xl border border-[var(--line)] bg-[#f8fafc] dark:bg-slate-900 p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-200/80 dark:border-slate-800 pb-2.5">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--muted)]">Metode Pembayaran</span>
                <p className="font-bold text-xs sm:text-sm text-[var(--ink)]">Cash (Bayar Tunai di Tempat)</p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 rounded-md">
                Menunggu Pembayaran
              </span>
            </div>

            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 text-xs space-y-1 text-amber-900 dark:text-amber-300">
              <p className="font-bold">Langkah Pengambilan Unit:</p>
              <ol className="list-decimal list-inside space-y-0.5 text-[11px] leading-relaxed">
                <li>Datang ke toko Grent (Jl. Margonda Raya No. 525, Depok) maksimal 24 jam.</li>
                <li>Tunjukkan invoice kepada kasir dan bayar tunai <strong>{formatIDR(bookingResult.totalPrice)}</strong>.</li>
                <li>Petugas konfirmasi pembayaran menjadi <strong>LUNAS</strong> dan unit diserahkan.</li>
              </ol>
            </div>

            <Link
              href={`/invoice/${bookingResult.id}`}
              className="btn-sheen block text-center w-full rounded-xl bg-[var(--cta)] py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-[var(--accent)]"
            >
              Lihat Lembar Invoice Pemesanan Cash →
            </Link>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={() => showToast("Maaf ya lagi diperbaiki link nya", "info")}
            className="btn-tactile flex-1 rounded-xl bg-emerald-600 py-2.5 text-center text-xs font-bold text-white shadow-sm hover:bg-emerald-700 cursor-pointer"
          >
            Hubungi WhatsApp Admin Toko
          </button>
          <Link
            href="/katalog"
            className="btn-tactile rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-5 py-2.5 text-center text-xs font-semibold text-[var(--ink)] hover:bg-gray-50 dark:hover:bg-slate-700"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  // ================= GATE 1: WAJIB LOGIN GOOGLE =================
  if (!customerUser && !isAdmin) {
    return (
      <div className="border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-8 rounded-2xl shadow-sm text-center space-y-4">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 shadow-sm border border-blue-100">
          <svg className="h-7 w-7" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-100 px-2.5 py-0.5 rounded-full">
            Verifikasi Pelanggan
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)] mt-2">
            Wajib Masuk Akun untuk Menyewa
          </h2>
          <p className="mt-2 text-xs text-[var(--muted)] max-w-sm mx-auto leading-relaxed">
            Untuk menjaga keamanan transaksi dan menghindari pemesanan fiktif, pelanggan wajib masuk dengan akun Google atau akun Member Grent terlebih dahulu sebelum melakukan sewa.
          </p>
        </div>

        <div className="pt-2">
          <Link
            href={`/login?next=/rent/${phone.id}`}
            className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-[var(--ink)] px-6 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-[var(--accent)] shadow-md transition active:scale-[0.99]"
          >
            <span>Masuk untuk Lanjut Booking →</span>
          </Link>
        </div>
      </div>
    );
  }

  // ================= GATE 2: WAJIB MELENGKAPI PROFIL (KTP, NAMA, ALAMAT, TTL, NO HP) =================
  if (!isAdmin && !isProfileComplete) {
    return (
      <div className="border border-amber-300 bg-amber-50/70 p-4 sm:p-8 rounded-2xl shadow-sm text-center space-y-4 animate-in fade-in">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 shadow-sm border border-amber-200">
          <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
        </div>

        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-200/80 px-2.5 py-0.5 rounded-full">
            Verifikasi Identitas Wajib
          </span>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[var(--ink)] mt-2">
            Lengkapi Profil Anda untuk Melanjutkan Sewa
          </h2>
          <p className="mt-2 text-xs text-[var(--muted)] max-w-md mx-auto leading-relaxed">
            Halo <strong>{customerUser?.name}</strong>, sesuai ketentuan resmi rental gadget Grent, setiap pelanggan wajib melengkapi data profil diri dan mengunggah foto e-KTP asli sebelum dapat melakukan pemesanan.
          </p>
        </div>

        {/* Checklist kelengkapan data diri */}
        <div className="rounded-xl border border-amber-200 bg-white p-3.5 sm:p-4 text-xs text-left max-w-md mx-auto space-y-2">
          <p className="font-bold text-[var(--ink)] text-[11px] uppercase tracking-wider mb-1">
            Status Kelengkapan Data Profil Anda:
          </p>
          <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100">
            <span className="text-[var(--muted)]">Foto e-KTP Fisik Asli:</span>
            {customerProfile?.idCardUrl ? (
              <span className="shrink-0 font-bold text-emerald-700">Sudah Diunggah</span>
            ) : (
              <span className="shrink-0 font-bold text-red-600">Belum Ada (Wajib)</span>
            )}
          </div>
          <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100">
            <span className="text-[var(--muted)]">Nama Lengkap (Sesuai KTP):</span>
            {customerProfile?.name ? (
              <span className="shrink-0 font-bold text-emerald-700">Sudah Terisi</span>
            ) : (
              <span className="shrink-0 font-bold text-red-600">Belum Ada (Wajib)</span>
            )}
          </div>
          <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100">
            <span className="text-[var(--muted)]">Tempat, Tanggal Lahir (TTL):</span>
            {customerProfile?.birthInfo ? (
              <span className="shrink-0 font-bold text-emerald-700">Sudah Terisi</span>
            ) : (
              <span className="shrink-0 font-bold text-red-600">Belum Ada (Wajib)</span>
            )}
          </div>
          <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100">
            <span className="text-[var(--muted)]">Alamat Lengkap Domisili:</span>
            {customerProfile?.address ? (
              <span className="shrink-0 font-bold text-emerald-700">Sudah Terisi</span>
            ) : (
              <span className="shrink-0 font-bold text-red-600">Belum Ada (Wajib)</span>
            )}
          </div>
          <div className="flex justify-between items-center gap-2 py-1">
            <span className="text-[var(--muted)]">Nomor HP / WhatsApp Aktif:</span>
            {customerProfile?.phone ? (
              <span className="shrink-0 font-bold text-emerald-700">Sudah Terisi</span>
            ) : (
              <span className="shrink-0 font-bold text-red-600">Belum Ada (Wajib)</span>
            )}
          </div>
        </div>

        <div className="pt-2">
          <Link
            href={`/profile?next=/rent/${phone.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 shadow-md transition active:scale-[0.99]"
          >
            <span>Lengkapi Profil Saya Sekarang →</span>
          </Link>
        </div>
      </div>
    );
  }

  // ================= FORM BOOKING GADGET (JIKA PROFIL LENGKAP) =================
  return (
    <>
      <form onSubmit={handleInitiateBooking} className="space-y-3 border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 rounded-2xl shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        {/* Header Form + Banner Profil Terverifikasi */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--line)]/70">
          <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-[var(--ink)]">
            Formulir Booking Gadget
          </h2>
          <div className="flex items-center gap-2 rounded-lg bg-emerald-50/90 border border-emerald-200/80 px-2.5 py-1 text-[11px] text-emerald-900">
            <span className="font-bold">{customerName}</span>
            <Link
              href={`/profile?next=/rent/${phone.id}`}
              className="text-[10px] bg-emerald-200/70 hover:bg-emerald-300 text-emerald-800 font-bold px-1.5 py-0.5 rounded transition"
            >
              Edit Profil
            </Link>
          </div>
        </div>

        {/* Input Data Penyewa Manual khusus Admin (walk-in / tanpa sesi customer) */}
        {isAdmin && !customerUser && (
          <div className="rounded-xl border border-[var(--line)] bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              Data Penyewa (Input Manual Admin)
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama lengkap penyewa *"
                className="w-full border border-[var(--line)] bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)]"
              />
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="No. HP / WhatsApp *"
                className="w-full border border-[var(--line)] bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)]"
              />
            </div>
            <input
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              placeholder="Email penyewa *"
              className="w-full border border-[var(--line)] bg-white dark:bg-slate-950 px-3 py-2 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)]"
            />
          </div>
        )}

        {/* Input Tanggal Sewa + Toggle Kalender Ketersediaan */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold text-[var(--muted)] uppercase">
              Jadwal Sewa
            </span>
            <button
              type="button"
              onClick={() => setShowCalendar((prev) => !prev)}
              className="btn-tactile text-[11px] font-bold text-[var(--accent)] hover:underline cursor-pointer"
            >
              {showCalendar ? "Tutup Kalender" : "Lihat Kalender Ketersediaan"}
            </button>
          </div>
          <p className="text-[10px] text-[var(--muted)]">
            1 jadwal aktif per tipe unit untuk menghindari bentrok serah terima.
          </p>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--muted)] uppercase">
                Mulai Sewa
              </label>
              <input
                type="date"
                required
                min={today}
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="w-full border border-[var(--line)] bg-white px-3 py-1.5 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)] font-semibold"
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-bold text-[var(--muted)] uppercase">
                Selesai Sewa
              </label>
              <input
                type="date"
                required
                min={startDate ? addDaysToIso(startDate, 1) : tomorrow}
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full border border-[var(--line)] bg-white px-3 py-1.5 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)] font-semibold"
              />
            </div>
          </div>

          {showCalendar && (
            <AvailabilityCalendar
              bookedRanges={bookedRanges}
              startDate={startDate}
              endDate={endDate}
              onSelectDates={(nextStart, nextEnd) => {
                setStartDate(nextStart);
                setEndDate(nextEnd);
              }}
            />
          )}
        </div>

        {/* Indikator Jadwal Terisi & Validasi Overlapping Compact */}
        {(bookedRanges.length > 0 || overlappingBooking) && (
          <div className="space-y-1.5">
            {bookedRanges.length > 0 && (
              <div className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">Terisi:</span>
                {bookedRanges.map((b, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-900 dark:text-amber-300 border border-amber-200 dark:border-amber-800/70 text-[10px] font-semibold"
                  >
                    {new Date(b.startDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} –{" "}
                    {new Date(b.endDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                  </span>
                ))}
              </div>
            )}

            {overlappingBooking && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 text-rose-800 dark:text-rose-300 text-[11px] leading-snug">
                <strong>Jadwal Bertabrakan:</strong> Sudah terisi{" "}
                {new Date(overlappingBooking.startDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" })} s.d.{" "}
                {new Date(overlappingBooking.endDate).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}. Silakan pilih tanggal setelah unit kembali.
              </div>
            )}
          </div>
        )}

        {/* Pilihan Paket Sewa & Metode Pengambilan */}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--muted)] uppercase">
              Paket Sewa
            </label>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {(["HARIAN", "MINGGUAN", "BULANAN"] as const).map((pkg) => (
                <button
                  type="button"
                  key={pkg}
                  onClick={() => handlePackageChange(pkg)}
                  className={`py-2 px-1 text-center rounded-xl border transition ${
                    rentalPackage === pkg
                      ? "border-[var(--cta)] bg-[var(--cta)] text-white font-bold shadow-xs"
                      : "border-[var(--line)] bg-white dark:bg-slate-900 text-[var(--muted)] hover:border-gray-400"
                  }`}
                >
                  {pkg === "HARIAN" && "Harian"}
                  {pkg === "MINGGUAN" && "7+ Hari"}
                  {pkg === "BULANAN" && "30+ Hari"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-bold text-[var(--muted)] uppercase">
              Pengambilan Unit
            </label>
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setDeliveryMethod("PICKUP")}
                className={`py-2 px-2 text-center rounded-xl border transition ${
                  deliveryMethod === "PICKUP"
                    ? "border-[var(--cta)] bg-[var(--cta)] text-white font-bold"
                    : "border-[var(--line)] bg-white dark:bg-slate-900 text-[var(--muted)] hover:border-gray-400"
                }`}
              >
                Ambil di Toko
              </button>
              <button
                type="button"
                onClick={() => setDeliveryMethod("DELIVERY")}
                className={`py-2 px-2 text-center rounded-xl border transition ${
                  deliveryMethod === "DELIVERY"
                    ? "border-[var(--cta)] bg-[var(--cta)] text-white font-bold"
                    : "border-[var(--line)] bg-white dark:bg-slate-900 text-[var(--muted)] hover:border-gray-400"
                }`}
              >
                Antar Kurir
              </button>
            </div>
          </div>
        </div>

        {deliveryMethod === "DELIVERY" && (
          <div>
            <input
              type="text"
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="w-full border border-[var(--line)] bg-white px-3 py-2 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)]"
              placeholder="Alamat lengkap pengantaran beserta nomor rumah & patokan..."
            />
          </div>
        )}

        {/* Pilihan Metode Pembayaran (QRIS / CASH) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-[11px] font-bold text-[var(--muted)] uppercase">
              Metode Pembayaran
            </label>
            <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              Berlaku 24 Jam
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <button
              type="button"
              onClick={() => setPaymentMethod("QRIS")}
              className={`px-3 py-2 text-left border rounded-xl transition cursor-pointer ${
                paymentMethod === "QRIS"
                  ? "border-[var(--cta)] bg-[var(--cta)] text-white font-semibold shadow-sm"
                  : "border-[var(--line)] bg-white dark:bg-slate-900 text-[var(--ink)] hover:border-gray-400"
              }`}
            >
              <p className="font-bold">QRIS Instan</p>
              <p className={`text-[10px] ${paymentMethod === "QRIS" ? "text-gray-300" : "text-emerald-700 dark:text-emerald-400 font-medium"}`}>
                Invoice langsung terbit
              </p>
            </button>

            <button
              type="button"
              onClick={() => setPaymentMethod("CASH")}
              className={`px-3 py-2 text-left border rounded-xl transition cursor-pointer ${
                paymentMethod === "CASH"
                  ? "border-[var(--cta)] bg-[var(--cta)] text-white font-semibold shadow-sm"
                  : "border-[var(--line)] bg-white dark:bg-slate-900 text-[var(--ink)] hover:border-gray-400"
              }`}
            >
              <p className="font-bold">Cash (Tunai)</p>
              <p className={`text-[10px] ${paymentMethod === "CASH" ? "text-gray-300" : "text-[var(--muted)]"}`}>
                Bayar saat ambil di toko
              </p>
            </button>
          </div>

          {paymentMethod === "CASH" && (
            <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-900">
              <strong>Info Cash:</strong> Pembayaran dilakukan tunai kepada petugas kasir saat pengambilan unit di toko Margonda.
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="booking-promo" className="block text-[11px] font-bold text-[var(--muted)] uppercase">
            Kode Promo (opsional)
          </label>
          <input
            id="booking-promo"
            type="text"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
            className="w-full border border-[var(--line)] bg-white dark:bg-slate-900 px-3 py-2 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)] uppercase tracking-wide font-semibold"
            placeholder="Contoh: WEEKEND10 atau PAYDAYGRENT"
          />
          {promoCode.trim() && estimate && (
            <p
              className={`text-[11px] font-semibold ${
                estimate.promoEval.valid
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {estimate.promoEval.valid
                ? `✓ ${estimate.promoEval.label} diterapkan (-${formatIDR(estimate.promoDiscountAmount)})`
                : estimate.promoEval.error}
            </p>
          )}
        </div>

        <div>
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={500}
            className="w-full border border-[var(--line)] bg-white px-3 py-2 text-base sm:text-xs rounded-xl outline-none focus:border-[var(--accent)]"
            placeholder="Catatan tambahan (opsional): misal request aplikasi atau jam ambil..."
          />
        </div>

        {/* Ringkasan & Tombol Lanjut Jadi 1 Bar Padat dengan Animasi Harga */}
        {estimate && (
          <div className="rounded-xl border border-slate-800 dark:border-slate-700 bg-[var(--cta)] p-3.5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div key={`${estimate.total}-${estimate.package}-${estimate.days}`} className="text-xs animate-price-pop">
              <p className="text-slate-300 text-[11px]">
                {estimate.days} Hari · Paket <strong className="text-emerald-400">{estimate.package}</strong>
                {estimate.discountPercent > 0 && ` (-${estimate.discountPercent}%)`}
              </p>
              {(estimate.memberDiscountAmount > 0 || estimate.promoDiscountAmount > 0) && (
                <p className="text-[10px] text-emerald-300 mt-0.5">
                  {estimate.memberDiscountAmount > 0 &&
                    `Diskon Member -${estimate.memberDiscountPercent}% (-${formatIDR(estimate.memberDiscountAmount)})`}
                  {estimate.memberDiscountAmount > 0 && estimate.promoDiscountAmount > 0 && " · "}
                  {estimate.promoDiscountAmount > 0 &&
                    `Promo ${estimate.promoEval.code} (-${formatIDR(estimate.promoDiscountAmount)})`}
                </p>
              )}
              <p className="text-lg sm:text-xl font-black text-white">
                {formatIDR(estimate.total)}{" "}
                <span className="text-[11px] font-normal text-slate-400">({paymentMethod})</span>
              </p>
            </div>

            <button
              type="submit"
              disabled={loading || !estimate || Boolean(overlappingBooking)}
              className="btn-sheen rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-teal-500 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              {loading
                ? "Memproses..."
                : overlappingBooking
                ? "Pilih Tanggal Lain"
                : "Lanjutkan Pemesanan →"}
            </button>
          </div>
        )}

        {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}
      </form>

      {/* ================= MODAL S&K & KEBIJAKAN DENDA: LAYOUT 2 KOLOM TANPA SCROLL DI LAPTOP ================= */}
      {showTermsModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Syarat, ketentuan, dan kebijakan denda rental"
            onClick={(e) => {
              if (e.target === e.currentTarget && !loading) {
                setShowTermsModal(false);
              }
            }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
          >
          <div className="animate-modal relative w-full max-w-5xl max-h-[94vh] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-slate-800">
            {/* Header Modal Compact */}
            <div className="px-5 py-3.5 border-b border-[var(--line)] bg-[#f8fafc] dark:bg-slate-800/90 flex items-center justify-between shrink-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 dark:bg-emerald-950/70 dark:text-emerald-300 px-2 py-0.5 rounded">
                  Persetujuan Wajib
                </span>
                <h3 className="font-[family-name:var(--font-display)] text-base sm:text-lg font-extrabold text-[var(--ink)]">
                  Syarat, Ketentuan &amp; Kebijakan Denda Rental
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup syarat dan ketentuan"
                onClick={() => setShowTermsModal(false)}
                className="h-7 w-7 rounded-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-center text-gray-500 dark:text-slate-400 hover:text-black dark:hover:text-white transition"
              >
                ✕
              </button>
            </div>

            {/* Isi 2 Kolom Sejajar Agar Muat 1 Layar Penuh Tanpa Slide ke Bawah */}
            <div className="p-4 sm:p-5 overflow-y-auto lg:overflow-visible grid gap-4 lg:grid-cols-[0.9fr_1.1fr] text-xs leading-relaxed text-[var(--ink)]">
              {/* Kolom Kiri: Ringkasan + Ketentuan Pokok + Checkbox */}
              <div className="flex flex-col justify-between space-y-3 lg:border-r lg:border-[var(--line)] lg:pr-5">
                <div className="space-y-3">
                  {estimate && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3 grid grid-cols-3 gap-2 text-[11px]">
                      <div>
                        <span className="text-[10px] text-[var(--muted)] uppercase font-semibold block">Unit</span>
                        <p className="font-bold text-[var(--ink)] truncate">{phone.model}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-[var(--muted)] uppercase font-semibold block">Durasi</span>
                        <p className="font-bold text-[var(--ink)]">{estimate.days} Hari</p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-[var(--muted)] uppercase font-semibold block">Total</span>
                        <p className="font-extrabold text-emerald-700 dark:text-emerald-400">{formatIDR(estimate.total)}</p>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <h4 className="font-bold text-xs sm:text-sm text-[var(--ink)] flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-emerald-500"></span>
                      1. Ketentuan Pokok Peminjaman:
                    </h4>
                    <ul className="list-disc list-inside space-y-1 text-[11px] text-[var(--muted)]">
                      <li>
                        <strong>Jaminan Identitas:</strong> Serahkan e-KTP fisik asli saat serah terima unit sebagai jaminan resmi selama masa sewa.
                      </li>
                      <li>
                        <strong>Waktu Sewa Realtime:</strong> Durasi berjalan tepat sesuai jumlah hari pemesanan sejak serah terima dilakukan.
                      </li>
                      <li>
                        <strong>Penggunaan Wajar:</strong> Dilarang membongkar hardware, root/jailbreak, atau melepas stiker garansi Grent.
                      </li>
                      <li>
                        <strong>Batas Pembayaran:</strong> Selesaikan pembayaran QRIS/Cash maksimal 24 jam sebelum unit diserahkan.
                      </li>
                    </ul>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 p-3 rounded-xl border-2 border-emerald-500 bg-emerald-50/60 dark:bg-emerald-950/40 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => setAgreeTerms(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0"
                  />
                  <span className="text-[11px] font-bold text-emerald-950 dark:text-emerald-200 leading-snug">
                    Saya sudah membaca dan menyetujui seluruh ketentuan peminjaman serta kebijakan denda Grent.
                  </span>
                </label>
              </div>

              {/* Kolom Kanan: Kebijakan Denda Compact */}
              <div className="space-y-2">
                <h4 className="font-bold text-xs sm:text-sm text-red-700 dark:text-red-400 flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-600"></span>
                  2. Kebijakan Denda &amp; Sanksi Pelanggaran:
                </h4>

                <div className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50/40 dark:bg-red-950/30 divide-y divide-red-200/70 dark:divide-red-900/50 text-[11px]">
                  <div className="px-3 py-2">
                    <p className="font-bold text-red-900 dark:text-red-300">A. Terlambat Mengembalikan (Late Return)</p>
                    <p className="text-red-800/90 dark:text-red-200/90">Biaya sewa harian berjalan + <strong>denda Rp 50.000 / hari</strong> jika telat tanpa konfirmasi min. 6 jam sebelum selesai.</p>
                  </div>
                  <div className="px-3 py-2">
                    <p className="font-bold text-red-900 dark:text-red-300">B. Kerusakan Fisik Ringan (Lecet / Baret / Dent)</p>
                    <p className="text-red-800/90 dark:text-red-200/90">Biaya rekondisi <strong>Rp 100.000 – Rp 350.000</strong> per titik sesuai pemeriksaan fisik saat kembali.</p>
                  </div>
                  <div className="px-3 py-2">
                    <p className="font-bold text-red-900 dark:text-red-300">C. Kerusakan Berat (Layar Pecah / Terkena Air / Mati)</p>
                    <p className="text-red-800/90 dark:text-red-200/90">Biaya ganti suku cadang resmi di <strong>Official Service Center</strong> sesuai nota aktual.</p>
                  </div>
                  <div className="px-3 py-2">
                    <p className="font-bold text-red-900 dark:text-red-300">D. Kehilangan Aksesoris Unit</p>
                    <p className="text-red-800/90 dark:text-red-200/90">Adaptor Laptop: <strong>Rp 450rb–850rb</strong> · Kabel/Charger HP: <strong>Rp 150rb–350rb</strong> · Tas: <strong>Rp 150rb–300rb</strong> · Stylus: <strong>Rp 800rb–1,8jt</strong>.</p>
                  </div>
                  <div className="px-3 py-2 bg-red-100/60 dark:bg-red-950/60">
                    <p className="font-bold text-red-950 dark:text-red-200">E. Kehilangan Total Unit / Penggelapan</p>
                    <p className="text-red-900 dark:text-red-300">Wajib ganti <strong>100% harga pasar unit baru</strong> dan diproses hukum sesuai <strong>KUHP Pasal 372</strong>.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Modal: Tombol Aksi */}
            <div className="px-5 py-3 border-t border-[var(--line)] bg-[#f8fafc] dark:bg-slate-900 flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="btn-tactile px-4 py-2 text-xs font-semibold rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 text-[var(--muted)] hover:text-[var(--ink)] hover:bg-gray-50 dark:hover:bg-slate-700"
              >
                Batal / Periksa Lagi
              </button>

              <button
                type="button"
                disabled={!agreeTerms || loading}
                onClick={executeBookingOrder}
                className="btn-sheen px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {loading ? "Memproses..." : "Saya Setuju & Konfirmasi Pesanan →"}
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
