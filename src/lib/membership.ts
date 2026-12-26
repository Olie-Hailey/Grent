export type MembershipPlanId = "REGULAR" | "SILVER" | "GOLD" | "PLATINUM";

export type MembershipPlan = {
  id: MembershipPlanId;
  name: string;
  badge: string;
  tagline: string;
  monthlyPrice: number;
  discountPercent: number;
  discountLabel: string;
  popular?: boolean;
  benefits: string[];
};

export const MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: "REGULAR",
    name: "Akun Reguler",
    badge: "Gratis",
    tagline: "Daftar akun customer biasa tanpa biaya langganan bulanan.",
    monthlyPrice: 0,
    discountPercent: 0,
    discountLabel: "Tarif Normal",
    benefits: [
      "Gratis tanpa biaya bulanan",
      "Akses penuh booking semua unit katalog",
      "Simpan riwayat pesanan & invoice digital",
    ],
  },
  {
    id: "SILVER",
    name: "Grent Silver",
    badge: "Hemat Rutin",
    tagline: "Pas untuk kebutuhan kuliah, tugas, dan sewa bulanan ringan.",
    monthlyPrice: 49000,
    discountPercent: 5,
    discountLabel: "Diskon 5%",
    benefits: [
      "Diskon tambahan 5% untuk sewa harian & mingguan",
      "Gratis antar-jemput 1x/bulan (area Depok)",
      "Prioritas antrean unit saat akhir pekan",
    ],
  },
  {
    id: "GOLD",
    name: "Grent Gold",
    badge: "Paling Populer",
    tagline: "Paling pas untuk kreator, freelancer, dan pekerja WFH aktif.",
    monthlyPrice: 99000,
    discountPercent: 12,
    discountLabel: "Diskon 12%",
    popular: true,
    benefits: [
      "Diskon tambahan 12% untuk semua kategori gadget",
      "Gratis antar-jemput sepuasnya area Depok & Jaksel",
      "Bebas deposit untuk unit Smartphone & Tablet",
      "Unit pengganti cepat jika ada kendala teknis",
    ],
  },
  {
    id: "PLATINUM",
    name: "Grent Platinum",
    badge: "All-Access Pro",
    tagline: "Akses penuh untuk tim produksi, event rutin, dan pengguna pro.",
    monthlyPrice: 189000,
    discountPercent: 20,
    discountLabel: "Diskon 20%",
    benefits: [
      "Diskon tambahan 20% semua unit (termasuk MacBook Pro & ROG)",
      "Gratis antar-jemput seluruh Jabodetabek",
      "Bebas deposit untuk semua kategori termasuk Laptop",
      "Early booking unit flagship terbaru & CS prioritas",
    ],
  },
];

export function getMembershipPlan(planId: string): MembershipPlan | null {
  const clean = planId.trim().toUpperCase();
  return MEMBERSHIP_PLANS.find((plan) => plan.id === clean) ?? null;
}

export function getMembershipDiscountPercent(planId?: string | null): number {
  if (!planId) return 0;
  return getMembershipPlan(planId)?.discountPercent ?? 0;
}

export function formatMembershipLabel(planId?: string | null): string {
  if (!planId) return "";
  if (planId.trim().toUpperCase() === "REGULAR") return "Akun Reguler Grent";
  const found = getMembershipPlan(planId);
  if (found) return `Member ${found.name}`;
  return `Member Grent ${planId}`;
}
