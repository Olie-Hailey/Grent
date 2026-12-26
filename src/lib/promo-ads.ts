export type PromoAdSlide = {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  imageUrl?: string;
  /** Gambar khusus layar laptop/desktop (rasio 16:9) */
  desktopImageUrl?: string;
  /** Gambar khusus layar HP (rasio 3:4) */
  mobileImageUrl?: string;
  href?: string;
  action?: "whatsapp";
};

/** Interval pergantian banner iklan promo: 1 menit */
export const PROMO_AD_INTERVAL_MS = 60_000;

/**
 * Daftar banner iklan promo Grent (disajikan dari folder URL-safe /promos/).
 * Rasio kontainer otomatis 16:9 di laptop/desktop dan 3:4 di HP.
 */
export const PROMO_AD_SLIDES: PromoAdSlide[] = [
  {
    id: "ad-promo-utama",
    tag: "PROMO UTAMA",
    title: "Promo Utama Grent",
    subtitle: "Banner iklan promo utama Grent",
    desktopImageUrl: "/promos/16-9/banner-promo-grent.jpg",
    mobileImageUrl: "/promos/3-4/brosur-promo-grent.jpg",
    href: "/katalog",
  },
  {
    id: "ad-promo-mingguan",
    tag: "HEMAT 15%",
    title: "Promo Paket Mingguan",
    subtitle: "Sewa minimal 7 hari hemat 15%",
    desktopImageUrl: "/promos/16-9/promo-mingguan-16x9.jpg",
    mobileImageUrl: "/promos/3-4/promo-mingguan-3x4.jpg",
    href: "/katalog",
  },
  {
    id: "ad-promo-bulanan",
    tag: "HEMAT S/D 35%",
    title: "Promo Paket Bulanan",
    subtitle: "Sewa 30 hari lebih hemat untuk WFH & kantor",
    desktopImageUrl: "/promos/16-9/promo-bulanan-16x9.jpg",
    mobileImageUrl: "/promos/3-4/promo-bulanan-3x4.jpg",
    href: "/katalog",
  },
  {
    id: "ad-promo-antar-jemput",
    tag: "GRATIS ONGKIR",
    title: "Promo Free Antar-Jemput",
    subtitle: "Gratis antar-jemput wilayah Depok min. 3 hari",
    desktopImageUrl: "/promos/16-9/promo-antar-jemput-16x9.jpg",
    mobileImageUrl: "/promos/3-4/promo-antar-jemput-3x4.jpg",
    href: "/cara-sewa",
  },
  {
    id: "ad-promo-korporat",
    tag: "DISKON KORPORAT",
    title: "Promo Sewa Multi-Unit (Event)",
    subtitle:
      "Butuh 5 hingga 50+ laptop/iPad untuk pelatihan kantor atau expo? Harga grosir & invoice resmi.",
    desktopImageUrl: "/promos/16-9/promo-korporat-16x9.jpg",
    mobileImageUrl: "/promos/3-4/promo-korporat-3x4.jpg",
    action: "whatsapp",
  },
];
