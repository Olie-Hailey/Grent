import { prisma } from "@/lib/prisma";

export type CustomerProfileData = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  birthInfo: string;
  idCardUrl: string;
  avatarUrl: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
};

export const VERIFIED_TESTER_ACCOUNTS: Record<
  string,
  {
    name: string;
    phone: string;
    address: string;
    birthInfo: string;
    idCardUrl: string;
    avatarUrl: string;
  }
> = {
  "rafi.erbakti@example.com": {
    name: "Rafi Erbakti",
    phone: "0812-9876-5432",
    address: "Jl. Margonda Raya No. 100, Beji, Depok, Jawa Barat 16424",
    birthInfo: "Jakarta, 17 Agustus 2002",
    idCardUrl: "/ktp-verified-demo.svg",
    avatarUrl:
      "https://api.dicebear.com/7.x/avataaars/svg?seed=RafiErbakti&backgroundColor=1a73e8",
  },
  "rafi.pratama@example.com": {
    name: "Rafi",
    phone: "0812-3456-7890",
    address: "Jl. Margonda Raya No. 100, Depok, Jawa Barat",
    birthInfo: "Jakarta, 17 Agustus 2002",
    idCardUrl: "/ktp-verified-demo.svg",
    avatarUrl:
      "https://api.dicebear.com/7.x/initials/svg?seed=Rafi&backgroundColor=494c50",
  },
  "budi.santoso@example.com": {
    name: "Budi Santoso",
    phone: "0812-9876-5432",
    address: "Jl. Akses UI No. 45, Kelapa Dua, Depok",
    birthInfo: "Surabaya, 12 Mei 2001",
    idCardUrl: "/ktp-verified-demo.svg",
    avatarUrl:
      "https://api.dicebear.com/7.x/initials/svg?seed=Budi%20Santoso&backgroundColor=0f9f8a",
  },
};

function mapCustomerProfile(record: {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  birthInfo: string;
  idCardUrl: string;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): CustomerProfileData {
  const cleanPhone = (record.phone || "").trim();
  const isFullyFilled = Boolean(
    record.name?.trim().length >= 2 &&
      cleanPhone.length >= 8 &&
      cleanPhone.length <= 20 &&
      record.address?.trim() &&
      record.birthInfo?.trim() &&
      record.idCardUrl?.trim()
  );

  return {
    id: record.id,
    email: record.email,
    name: record.name,
    phone: record.phone || "",
    address: record.address || "",
    birthInfo: record.birthInfo || "",
    idCardUrl: record.idCardUrl || "",
    avatarUrl: record.avatarUrl || "",
    isCompleted: isFullyFilled,
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

/**
 * Mengambil profil pelanggan melalui Prisma ORM (kompatibel SQLite & PostgreSQL),
 * dan otomatis melengkapi akun demo terdaftar jika belum ada di database.
 */
export async function getCustomerProfileByEmail(
  email: string
): Promise<CustomerProfileData | null> {
  const cleanEmail = email.trim().toLowerCase();

  try {
    const existing = await prisma.customerProfile.findUnique({
      where: { email: cleanEmail },
    });

    if (!existing || !existing.isCompleted) {
      const preset = VERIFIED_TESTER_ACCOUNTS[cleanEmail];
      if (preset) {
        return await upsertCustomerProfile({
          email: cleanEmail,
          name: preset.name,
          phone: preset.phone,
          address: preset.address,
          birthInfo: preset.birthInfo,
          idCardUrl: preset.idCardUrl,
          avatarUrl: preset.avatarUrl,
        });
      }
    }

    if (!existing) return null;
    return mapCustomerProfile(existing);
  } catch {
    return null;
  }
}

/**
 * Menyimpan atau memperbarui profil pelanggan melalui Prisma ORM.
 */
export async function upsertCustomerProfile({
  email,
  name,
  phone,
  address,
  birthInfo,
  idCardUrl,
  avatarUrl,
}: {
  email: string;
  name: string;
  phone?: string;
  address?: string;
  birthInfo?: string;
  idCardUrl?: string;
  avatarUrl?: string;
}): Promise<CustomerProfileData> {
  const cleanEmail = email.trim().toLowerCase();

  const existing = await prisma.customerProfile
    .findUnique({ where: { email: cleanEmail } })
    .catch(() => null);

  const finalName = (name || existing?.name || "Customer Grent").trim();
  const finalPhone = (phone ?? existing?.phone ?? "").trim();
  const finalAddress = (address ?? existing?.address ?? "").trim();
  const finalBirthInfo = (birthInfo ?? existing?.birthInfo ?? "").trim();
  const finalIdCardUrl = (idCardUrl ?? existing?.idCardUrl ?? "").trim();
  const finalAvatarUrl = (avatarUrl ?? existing?.avatarUrl ?? "").trim();

  // Wajib isi: Foto KTP, Nama (>=2), Alamat, TTL, Email, dan nomor telepon (8–20 karakter)
  const isCompleted = Boolean(
    finalName.length >= 2 &&
      cleanEmail &&
      finalPhone.length >= 8 &&
      finalPhone.length <= 20 &&
      finalAddress &&
      finalBirthInfo &&
      finalIdCardUrl
  );

  const saved = await prisma.customerProfile.upsert({
    where: { email: cleanEmail },
    update: {
      name: finalName,
      phone: finalPhone,
      address: finalAddress,
      birthInfo: finalBirthInfo,
      idCardUrl: finalIdCardUrl,
      avatarUrl: finalAvatarUrl,
      isCompleted,
    },
    create: {
      email: cleanEmail,
      name: finalName,
      phone: finalPhone,
      address: finalAddress,
      birthInfo: finalBirthInfo,
      idCardUrl: finalIdCardUrl,
      avatarUrl: finalAvatarUrl,
      isCompleted,
    },
  });

  return mapCustomerProfile(saved);
}
