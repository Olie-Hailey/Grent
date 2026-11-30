import { readFile } from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { getCustomerSession, getSession } from "@/lib/auth";
import { getCustomerProfileByEmail } from "@/lib/customer-profile";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ filename: string }> };

const SAFE_KTP_FILENAME = /^ktp-\d+-[a-f0-9]+\.(jpg|png|webp|gif)$/i;

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

/**
 * Menyajikan berkas e-KTP privat hanya kepada pemilik profil atau admin yang terautentikasi.
 */
export async function GET(_request: Request, { params }: Params) {
  const { filename } = await params;

  if (!SAFE_KTP_FILENAME.test(filename) || filename.includes("..")) {
    return NextResponse.json({ error: "Nama file tidak valid" }, { status: 400 });
  }

  const [adminSession, customerSession] = await Promise.all([
    getSession(),
    getCustomerSession(),
  ]);

  if (!adminSession && !customerSession) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!adminSession && customerSession) {
    const profile = await getCustomerProfileByEmail(customerSession.email);
    const expectedUrl = `/api/private-files/${filename}`;
    if (!profile || profile.idCardUrl !== expectedUrl) {
      return NextResponse.json(
        { error: "Anda tidak memiliki izin mengakses berkas ini" },
        { status: 403 }
      );
    }
  }

  try {
    const filePath = path.join(process.cwd(), "private-uploads", "ktp", filename);
    const buffer = await readFile(filePath);
    const ext = filename.split(".").pop()?.toLowerCase() || "jpg";
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Berkas tidak ditemukan" }, { status: 404 });
  }
}
