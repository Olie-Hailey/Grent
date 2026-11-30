import { prisma } from "@/lib/prisma";
import { getAdminCredentials } from "@/lib/auth";

export type AdminProfileData = {
  id: string;
  username: string;
  email: string;
  name: string;
  phone: string;
  role: string;
  branch: string;
  avatarUrl: string;
  createdAt: string;
  updatedAt: string;
};

function mapAdminProfile(record: {
  id: string;
  username: string;
  email: string;
  name: string;
  phone: string | null;
  role: string | null;
  branch: string | null;
  avatarUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
}): AdminProfileData {
  return {
    id: record.id,
    username: record.username,
    email: record.email,
    name: record.name,
    phone: record.phone || "",
    role: record.role || "Staff Admin Operasional",
    branch: record.branch || "Grent Margonda Depok",
    avatarUrl: record.avatarUrl || "",
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
  };
}

/**
 * Mengambil profil admin melalui Prisma ORM agar kompatibel dengan SQLite maupun PostgreSQL.
 */
export async function getAdminProfile(username = "admin"): Promise<AdminProfileData> {
  const creds = getAdminCredentials();

  try {
    const existing = await prisma.adminProfile.findUnique({
      where: { username },
    });

    if (existing) {
      return mapAdminProfile(existing);
    }

    const created = await prisma.adminProfile.create({
      data: {
        username: creds.username || username,
        email: creds.email || "admin@staffadmin.id",
        name: "Petugas Admin Grent",
        phone: "0812-0000-0000",
        role: "Super Admin Operasional",
        branch: "Grent Margonda Raya, Depok",
        avatarUrl: "/logo.png",
      },
    });

    return mapAdminProfile(created);
  } catch {
    const now = new Date().toISOString();
    return {
      id: "admin_default",
      username: creds.username || username,
      email: creds.email || "admin@staffadmin.id",
      name: "Petugas Admin Grent",
      phone: "0812-0000-0000",
      role: "Super Admin Operasional",
      branch: "Grent Margonda Raya, Depok",
      avatarUrl: "/logo.png",
      createdAt: now,
      updatedAt: now,
    };
  }
}

/**
 * Memperbarui atau membuat profil admin melalui Prisma ORM.
 */
export async function updateAdminProfile({
  username = "admin",
  name,
  email,
  phone,
  role,
  branch,
  avatarUrl,
}: {
  username?: string;
  name: string;
  email?: string;
  phone?: string;
  role?: string;
  branch?: string;
  avatarUrl?: string;
}): Promise<AdminProfileData> {
  const current = await getAdminProfile(username);

  const finalName = (name || current.name).trim();
  const finalEmail = (email || current.email).trim();
  const finalPhone = (phone ?? current.phone).trim();
  const finalRole = (role ?? current.role).trim();
  const finalBranch = (branch ?? current.branch).trim();
  const finalAvatar = (avatarUrl ?? current.avatarUrl).trim();

  const updated = await prisma.adminProfile.upsert({
    where: { username },
    update: {
      name: finalName,
      email: finalEmail,
      phone: finalPhone,
      role: finalRole,
      branch: finalBranch,
      avatarUrl: finalAvatar,
    },
    create: {
      username,
      name: finalName,
      email: finalEmail,
      phone: finalPhone,
      role: finalRole,
      branch: finalBranch,
      avatarUrl: finalAvatar,
    },
  });

  return mapAdminProfile(updated);
}
