export type RentalStepItem = {
  num: string;
  shortTitle: string;
  badge: string;
  title: string;
  desc: string;
  highlights: string[];
  tip: string;
};

export const RENTAL_STEPS: RentalStepItem[] = [
  {
    num: "1",
    shortTitle: "Pilih Gadget",
    badge: "Mulai dari Katalog",
    title: "Pilih Gadget Sesuai Kebutuhan",
    desc: "Telusuri laptop, smartphone, atau tablet yang siap pakai. Gunakan filter kategori dan fitur bandingkan hingga 3 unit sebelum memilih.",
    highlights: [
      "Foto unit asli dengan info stok & tarif transparan",
      "Bisa bandingkan spesifikasi hingga 3 gadget sekaligus",
      "Semua perangkat sudah lolos pengecekan QC Grade A",
    ],
    tip: "Gunakan kolom pencarian di katalog untuk langsung menemukan seri seperti MacBook, iPhone, atau iPad.",
  },
  {
    num: "2",
    shortTitle: "Pilih Paket",
    badge: "Tarif Fleksibel",
    title: "Pilih Paket Durasi Sewa",
    desc: "Tentukan tanggal mulai dan selesai. Sistem otomatis menghitung total biaya serta menerapkan potongan harga untuk sewa lebih lama.",
    highlights: [
      "Harian (1–6 hari) cocok untuk kebutuhan singkat",
      "Mingguan (7+ hari) otomatis hemat sekitar 15%",
      "Bulanan (30+ hari) hemat hingga 35% untuk WFH/kantor",
    ],
    tip: "Cek kalender ketersediaan di halaman detail unit supaya jadwal sewa tidak bentrok.",
  },
  {
    num: "3",
    shortTitle: "Isi Form",
    badge: "Cepat & Aman",
    title: "Lengkapi Form & Persyaratan",
    desc: "Isi data diri singkat, unggah foto e-KTP asli untuk verifikasi identitas, lalu pilih metode pembayaran QRIS atau bayar tunai.",
    highlights: [
      "Data e-KTP disimpan privat dan hanya diakses admin",
      "Tersedia pembayaran QRIS instan atau Cash di tempat",
      "Ringkasan harga & S&K ditampilkan jelas sebelum konfirmasi",
    ],
    tip: "Setelah login, data profil yang sudah lengkap otomatis terisi saat booking berikutnya.",
  },
  {
    num: "4",
    shortTitle: "Serah Terima",
    badge: "Proses ~10 Menit",
    title: "Serah Terima Unit Cepat",
    desc: "Ambil unit langsung di toko Margonda Depok atau pilih layanan antar-jemput langsung ke rumah, kampus, maupun kantormu.",
    highlights: [
      "Gratis ongkir area Depok untuk sewa minimal 3 hari",
      "Pengecekan fisik & kelengkapan bersama petugas",
      "Unit diterima dalam kondisi bersih dan baterai terisi",
    ],
    tip: "Tunjukkan invoice atau ID booking saat pengambilan unit agar proses lebih cepat.",
  },
  {
    num: "5",
    shortTitle: "Deposit Kembali",
    badge: "Aman & Transparan",
    title: "Selesai & Deposit Kembali 100%",
    desc: "Kembalikan perangkat tepat waktu sesuai jadwal. Setelah inspeksi kondisi unit selesai, uang deposit langsung dikembalikan penuh.",
    highlights: [
      "Inspeksi pengembalian tercatat transparan di sistem",
      "Deposit kembali utuh 100% jika unit dalam kondisi baik",
      "Riwayat sewa dan invoice tersimpan rapi di akunmu",
    ],
    tip: "Ingin memperpanjang masa sewa? Hubungi admin sebelum batas waktu berakhir.",
  },
];
