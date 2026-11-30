import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomBytes } from "crypto";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_SERVERLESS_SIZE = 2 * 1024 * 1024; // 2MB untuk fallback Data URI

const isServerless = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

function fileToDataUrl(buffer: Buffer, mimeType: string): string {
  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}

function validateImageFile(file: File, label: string) {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error(`Format ${label} harus JPG, PNG, WEBP, atau GIF`);
  }

  const limit = isServerless ? MAX_SERVERLESS_SIZE : MAX_SIZE;
  if (file.size > limit) {
    throw new Error(
      `Ukuran ${label} maksimal ${isServerless ? "2MB" : "5MB"}`
    );
  }
}

export async function saveUploadedImage(file: File): Promise<string> {
  validateImageFile(file, "gambar");
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isServerless) {
    return fileToDataUrl(buffer, file.type);
  }

  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const filename = `${Date.now()}-${randomBytes(6).toString("hex")}.${ext}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");

  try {
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);
    return `/uploads/${filename}`;
  } catch (err) {
    // Fallback jika filesystem hosting bersifat read-only
    if ((err as NodeJS.ErrnoException)?.code === "EROFS") {
      return fileToDataUrl(buffer, file.type);
    }
    throw err;
  }
}

/**
 * Menyimpan foto e-KTP di direktori privat lokal atau Data URI saat berjalan di Vercel serverless.
 */
export async function savePrivateIdCard(file: File): Promise<string> {
  validateImageFile(file, "gambar KTP");
  const buffer = Buffer.from(await file.arrayBuffer());

  if (isServerless) {
    return fileToDataUrl(buffer, file.type);
  }

  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const filename = `ktp-${Date.now()}-${randomBytes(8).toString("hex")}.${ext}`;
  const privateDir = path.join(process.cwd(), "private-uploads", "ktp");

  try {
    await mkdir(privateDir, { recursive: true });
    await writeFile(path.join(privateDir, filename), buffer);
    return `/api/private-files/${filename}`;
  } catch (err) {
    if ((err as NodeJS.ErrnoException)?.code === "EROFS") {
      return fileToDataUrl(buffer, file.type);
    }
    throw err;
  }
}
