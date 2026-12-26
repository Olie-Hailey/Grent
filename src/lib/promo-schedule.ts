export type PromoAccent = "emerald" | "indigo" | "amber" | "purple";

export type PromoEvent = {
  id: string;
  title: string;
  badge: string;
  accent: PromoAccent;
  startTime: string;
  endTime: string;
  description: string;
  terms: string[];
  code?: string;
};

export type WibNow = {
  dateStr: string;
  timeStr: string;
  fullDateLabel: string;
  minutesOfDay: number;
  secondsOfDay: number;
  year: number;
  month: number;
  day: number;
};

export type PromoStatusInfo = {
  status: "LIVE" | "UPCOMING" | "ENDED";
  label: string;
  countdown?: string;
};

const SPECIAL_FIXED_DATES: Record<string, { title: string; description: string; code: string }> = {
  "01-01": {
    title: "Promo Tahun Baru",
    description: "Tarif spesial awal tahun untuk dokumentasi, liburan, dan persiapan proyek baru.",
    code: "TAHUNBARU",
  },
  "08-17": {
    title: "Promo Kemerdekaan",
    description: "Potongan spesial HUT RI untuk semua kategori gadget selama jam operasional.",
    code: "MERDEKA",
  },
  "12-24": {
    title: "Promo Libur Akhir Tahun",
    description: "Tarif spesial liburan Natal & Tahun Baru untuk smartphone flagship dan laptop.",
    code: "LIBURAN26",
  },
  "12-25": {
    title: "Promo Spesial Natal",
    description: "Bonus aksesoris pelengkap dan prioritas penjadwalan antar-jemput area Depok.",
    code: "NATAL26",
  },
  "12-31": {
    title: "Promo Malam Tahun Baru",
    description: "Harga spesial untuk sewa kamera smartphone flagship menyambut pergantian tahun.",
    code: "NEWYEAR27",
  },
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${pad2(h)}:${pad2(m)}:${pad2(s)}`;
}

function timeToSeconds(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 3600 + m * 60;
}

/**
 * Mengambil tanggal dan jam saat ini secara konsisten di zona waktu WIB (Asia/Jakarta).
 */
export function getWibNow(date: Date = new Date()): WibNow {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map: Record<string, string> = {};
  for (const part of parts) {
    map[part.type] = part.value;
  }

  const year = Number(map.year);
  const month = Number(map.month);
  const day = Number(map.day);
  const hour = Number(map.hour === "24" ? "0" : map.hour);
  const minute = Number(map.minute);
  const second = Number(map.second);
  const dateStr = `${year}-${pad2(month)}-${pad2(day)}`;
  const timeStr = `${pad2(hour)}:${pad2(minute)}:${pad2(second)}`;

  const fullDateLabel = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);

  return {
    dateStr,
    timeStr,
    fullDateLabel,
    minutesOfDay: hour * 60 + minute,
    secondsOfDay: hour * 3600 + minute * 60 + second,
    year,
    month,
    day,
  };
}

/**
 * Memformat tanggal YYYY-MM-DD menjadi label bahasa Indonesia.
 */
export function formatDateLabelId(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

/**
 * Mengembalikan daftar promo yang terjadwal pada tanggal YYYY-MM-DD (WIB).
 */
export function getPromosForDate(dateStr: string): PromoEvent[] {
  const [year, month, day] = dateStr.split("-").map(Number);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day, 12, 0, 0)).getUTCDay();
  const mmdd = `${pad2(month)}-${pad2(day)}`;

  const events: PromoEvent[] = [];

  // Rabu (3) & Kamis (4): Flash Hour Siang
  if (dayOfWeek === 3 || dayOfWeek === 4) {
    events.push({
      id: `${dateStr}-flash-hour`,
      title: "Flash Hour Siang",
      badge: "FLASH HOUR",
      accent: "emerald",
      startTime: "12:00",
      endTime: "15:00",
      description:
        "Bonus aksesoris charger fast charging atau adapter gratis untuk pemesanan pada jam makan siang.",
      terms: [
        "Berlaku untuk pemesanan yang dibuat pukul 12:00 – 15:00 WIB.",
        "Berlaku untuk seluruh kategori gadget di katalog Grent.",
        "Tidak dapat digabung dengan promo jam khusus lainnya.",
      ],
      code: "SIANGHEMAT",
    });
  }

  // Jumat (5), Sabtu (6), Minggu (0)
  if (dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0) {
    events.push({
      id: `${dateStr}-weekend-deal`,
      title: "Weekend Deal",
      badge: "WEEKEND DEAL",
      accent: "indigo",
      startTime: "09:30",
      endTime: "19:30",
      description:
        "Potongan 10% untuk sewa akhir pekan minimal 2 hari pada seluruh kategori gadget.",
      terms: [
        "Minimal durasi sewa 2 hari pada hari Jumat, Sabtu, atau Minggu.",
        "Berlaku untuk seluruh kategori laptop, smartphone, dan tablet.",
        "Potongan harga otomatis dihitung saat konfirmasi pesanan.",
      ],
      code: "WEEKEND10",
    });
  }

  // Payday promo (tanggal 25 s/d 28 tiap bulan)
  if (day >= 25 && day <= 28) {
    events.push({
      id: `${dateStr}-payday`,
      title: "Payday Promo",
      badge: "PAYDAY PROMO",
      accent: "amber",
      startTime: "09:30",
      endTime: "19:30",
      description:
        "Potongan tambahan paket mingguan dan bulanan disertai prioritas pengiriman area Depok.",
      terms: [
        "Berlaku setiap tanggal 25 – 28 pukul 09:30 – 19:30 WIB.",
        "Berlaku khusus untuk paket sewa mingguan dan bulanan.",
        "Termasuk prioritas penjadwalan antar-jemput wilayah Depok.",
      ],
      code: "PAYDAYGRENT",
    });
  }

  // Tanggal kembar (1/1, 2/2, ..., 12/12)
  if (month === day) {
    events.push({
      id: `${dateStr}-twin-date`,
      title: `Flash Deal Tanggal ${day}.${month}`,
      badge: "TANGGAL KEMBAR",
      accent: "purple",
      startTime: "10:00",
      endTime: "18:00",
      description:
        "Diskon kilat khusus tanggal kembar lengkap dengan gratis ongkir antar-jemput wilayah Depok.",
      terms: [
        "Berlaku khusus tanggal kembar pukul 10:00 – 18:00 WIB.",
        "Gratis ongkir antar-jemput berlaku khusus wilayah Depok.",
        "Kuota promo mengikuti ketersediaan stok unit aktif.",
      ],
      code: `GRENT${day}${month}`,
    });
  }

  // Hari libur / tanggal spesial tertentu
  const special = SPECIAL_FIXED_DATES[mmdd];
  if (special) {
    events.push({
      id: `${dateStr}-special`,
      title: special.title,
      badge: "SPECIAL DAY",
      accent: "purple",
      startTime: "09:30",
      endTime: "19:30",
      description: special.description,
      terms: [
        "Berlaku khusus pada tanggal spesial pukul 09:30 – 19:30 WIB.",
        "Berlaku untuk penyewa dengan profil & e-KTP terverifikasi.",
        "Tidak dapat digabung dengan promo kilat lainnya.",
      ],
      code: special.code,
    });
  }

  return events.sort((a, b) => a.startTime.localeCompare(b.startTime));
}

/**
 * Menentukan apakah sebuah promo pada tanggal terpilih sedang berlangsung, akan datang, atau selesai.
 */
export function getPromoTimeStatus(
  dateStr: string,
  promo: PromoEvent,
  now: WibNow
): PromoStatusInfo {
  const startSec = timeToSeconds(promo.startTime);
  const endSec = timeToSeconds(promo.endTime);

  if (dateStr < now.dateStr) {
    return { status: "ENDED", label: "Selesai" };
  }

  if (dateStr > now.dateStr) {
    return { status: "UPCOMING", label: "Akan Datang" };
  }

  if (now.secondsOfDay < startSec) {
    return {
      status: "UPCOMING",
      label: "Akan Datang",
      countdown: `Mulai dalam ${formatCountdown(startSec - now.secondsOfDay)}`,
    };
  }

  if (now.secondsOfDay < endSec) {
    return {
      status: "LIVE",
      label: "Sedang Berlangsung",
      countdown: `Berakhir dalam ${formatCountdown(endSec - now.secondsOfDay)}`,
    };
  }

  return { status: "ENDED", label: "Selesai" };
}

export type PromoEvaluation = {
  valid: boolean;
  code: string;
  discountPercent: number;
  label: string;
  error?: string;
};

const SPECIAL_CODE_TO_MMDD = new Map(
  Object.entries(SPECIAL_FIXED_DATES).map(([mmdd, item]) => [item.code, mmdd])
);

function rangeIncludesWeekend(startDate: string, days: number): boolean {
  const [y, m, d] = startDate.split("-").map(Number);
  if (!y || !m || !d) return false;
  const span = Math.max(1, Math.min(days, 14));
  for (let i = 0; i < span; i++) {
    const dow = new Date(Date.UTC(y, m - 1, d + i, 12, 0, 0)).getUTCDay();
    if (dow === 0 || dow === 5 || dow === 6) return true;
  }
  return false;
}

/**
 * Memvalidasi kode promo Grent dan mengembalikan persentase diskon yang berlaku.
 */
export function evaluatePromoCode(
  rawCode: string,
  context: { days: number; startDate: string; rentalPackage: string }
): PromoEvaluation {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: true, code: "", discountPercent: 0, label: "" };
  }

  const nowWib = getWibNow();
  const todayMmdd = `${pad2(nowWib.month)}-${pad2(nowWib.day)}`;
  const startMmdd = context.startDate.slice(5, 10);
  const todayDow = new Date(
    Date.UTC(nowWib.year, nowWib.month - 1, nowWib.day, 12, 0, 0)
  ).getUTCDay();

  if (code === "WEEKEND10") {
    const hasWeekend = rangeIncludesWeekend(context.startDate, context.days);
    if (context.days < 2 || !hasWeekend) {
      return {
        valid: false,
        code,
        discountPercent: 0,
        label: "Weekend Deal",
        error: "Kode WEEKEND10 berlaku untuk minimal 2 hari pada akhir pekan (Jum–Min).",
      };
    }
    return {
      valid: true,
      code,
      discountPercent: 10,
      label: "Weekend Deal (-10%)",
    };
  }

  if (code === "PAYDAYGRENT") {
    const isLongPackage =
      context.days >= 7 ||
      context.rentalPackage === "MINGGUAN" ||
      context.rentalPackage === "BULANAN";
    if (!isLongPackage) {
      return {
        valid: false,
        code,
        discountPercent: 0,
        label: "Payday Promo",
        error: "Kode PAYDAYGRENT berlaku khusus untuk paket mingguan atau bulanan (7+ hari).",
      };
    }
    return {
      valid: true,
      code,
      discountPercent: 10,
      label: "Payday Promo (-10%)",
    };
  }

  if (code === "SIANGHEMAT") {
    const isFlashWindow =
      (todayDow === 3 || todayDow === 4) &&
      nowWib.minutesOfDay >= 12 * 60 &&
      nowWib.minutesOfDay < 15 * 60;
    if (!isFlashWindow) {
      return {
        valid: false,
        code,
        discountPercent: 0,
        label: "Flash Hour Siang",
        error: "Kode SIANGHEMAT hanya berlaku Rabu & Kamis pukul 12:00–15:00 WIB.",
      };
    }
    return {
      valid: true,
      code,
      discountPercent: 5,
      label: "Flash Hour Siang (-5%)",
    };
  }

  const specialMmdd = SPECIAL_CODE_TO_MMDD.get(code);
  if (specialMmdd) {
    if (todayMmdd !== specialMmdd && startMmdd !== specialMmdd) {
      return {
        valid: false,
        code,
        discountPercent: 0,
        label: `Promo ${code}`,
        error: `Kode ${code} hanya berlaku pada tanggal promo spesial terkait.`,
      };
    }
    return {
      valid: true,
      code,
      discountPercent: 10,
      label: `Promo ${code} (-10%)`,
    };
  }

  const twinMatch = code.match(/^GRENT([1-9]|1[0-2])\1$/);
  if (twinMatch) {
    const num = Number(twinMatch[1]);
    const twinMmdd = `${pad2(num)}-${pad2(num)}`;
    if (todayMmdd !== twinMmdd && startMmdd !== twinMmdd) {
      return {
        valid: false,
        code,
        discountPercent: 0,
        label: `Promo ${code}`,
        error: `Kode ${code} hanya berlaku pada tanggal kembar ${num}.${num}.`,
      };
    }
    return {
      valid: true,
      code,
      discountPercent: 10,
      label: `Promo ${code} (-10%)`,
    };
  }

  return {
    valid: false,
    code,
    discountPercent: 0,
    label: "",
    error: "Kode promo tidak dikenali atau belum memenuhi syarat.",
  };
}
