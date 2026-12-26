export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function daysBetween(start: Date, end: Date): number {
  const ms = end.getTime() - start.getTime();
  const days = Math.ceil(ms / (1000 * 60 * 60 * 24));
  return Math.max(days, 1);
}

export function toDateInputValue(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/**
 * Menghitung potongan tambahan dari diskon member langganan dan kode promo.
 */
export function applyExtraDiscounts(
  baseTotal: number,
  memberDiscountPercent = 0,
  promoDiscountPercent = 0
): {
  memberDiscountAmount: number;
  promoDiscountAmount: number;
  finalTotal: number;
} {
  const safeBase = Math.max(0, Math.round(baseTotal));
  const memberRate = Math.max(0, Math.min(50, memberDiscountPercent));
  const promoRate = Math.max(0, Math.min(50, promoDiscountPercent));

  const memberDiscountAmount = Math.round((safeBase * memberRate) / 100);
  const afterMember = Math.max(0, safeBase - memberDiscountAmount);
  const promoDiscountAmount = Math.round((afterMember * promoRate) / 100);
  const finalTotal = Math.max(0, afterMember - promoDiscountAmount);

  return {
    memberDiscountAmount,
    promoDiscountAmount,
    finalTotal,
  };
}

export type RentalPackage = "HARIAN" | "MINGGUAN" | "BULANAN";

export function calculateRentalPrice(
  dailyPrice: number,
  days: number,
  pkg: RentalPackage = "HARIAN",
  customWeekly?: number | null,
  customMonthly?: number | null
): { total: number; discountPercent: number; effectiveDaily: number } {
  if (pkg === "BULANAN" || days >= 30) {
    if (customMonthly) {
      const months = Math.ceil(days / 30);
      const total = months * customMonthly;
      return {
        total,
        discountPercent: Math.max(0, Math.round((1 - total / (days * dailyPrice)) * 100)),
        effectiveDaily: Math.round(total / days),
      };
    }
    // Diskon default bulanan 35%
    const total = Math.round(days * dailyPrice * 0.65);
    return {
      total,
      discountPercent: 35,
      effectiveDaily: Math.round(total / days),
    };
  }

  if (pkg === "MINGGUAN" || days >= 7) {
    if (customWeekly) {
      const weeks = Math.ceil(days / 7);
      const total = weeks * customWeekly;
      return {
        total,
        discountPercent: Math.max(0, Math.round((1 - total / (days * dailyPrice)) * 100)),
        effectiveDaily: Math.round(total / days),
      };
    }
    // Diskon default mingguan 15%
    const total = Math.round(days * dailyPrice * 0.85);
    return {
      total,
      discountPercent: 15,
      effectiveDaily: Math.round(total / days),
    };
  }

  return {
    total: days * dailyPrice,
    discountPercent: 0,
    effectiveDaily: dailyPrice,
  };
}

export const WHATSAPP_NUMBER = "62895622996629"; // Nomor CS Grent

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

/**
 * Menghasilkan 2 huruf inisial nama yang konsisten untuk avatar.
 */
export function getNameInitials(name?: string | null, fallback = "GR"): string {
  const words = (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function buildWhatsAppBookingMessage(params: {
  bookingId?: string;
  customerName: string;
  gadgetModel: string;
  startDate: string;
  endDate: string;
  days: number;
  rentalPackage: string;
  deliveryMethod: string;
  deliveryAddress?: string | null;
  totalPrice: number;
}): string {
  const deliveryText =
    params.deliveryMethod === "DELIVERY"
      ? `Antar-Jemput ke Alamat (${params.deliveryAddress || "-"})`
      : "Ambil Sendiri di Toko";

  const lines = [
    `Halo Admin Grent, saya ingin konfirmasi sewa gadget:`,
    params.bookingId ? `• *ID Booking:* ${params.bookingId}` : null,
    `• *Nama Penyewa:* ${params.customerName}`,
    `• *Unit Gadget:* ${params.gadgetModel}`,
    `• *Durasi:* ${params.days} Hari (${params.startDate} s/d ${params.endDate})`,
    `• *Paket Sewa:* ${params.rentalPackage}`,
    `• *Metode Serah Terima:* ${deliveryText}`,
    `• *Total Biaya:* ${formatIDR(params.totalPrice)}`,
    ``,
    `Mohon info ketersediaan & jadwal serah terima. Terima kasih!`,
  ].filter(Boolean);

  return encodeURIComponent(lines.join("\n"));
}
