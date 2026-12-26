export type ProfileDraft = {
  name: string;
  phone: string;
  address: string;
  birthInfo: string;
  updatedAt: number;
};

function getDraftKey(email: string): string {
  return `grent-profile-draft:${email.trim().toLowerCase()}`;
}

export function loadProfileDraft(email: string): ProfileDraft | null {
  if (typeof window === "undefined" || !email.trim()) return null;
  try {
    const raw = window.localStorage.getItem(getDraftKey(email));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ProfileDraft>;
    if (typeof parsed !== "object" || parsed === null) return null;
    return {
      name: typeof parsed.name === "string" ? parsed.name : "",
      phone: typeof parsed.phone === "string" ? parsed.phone : "",
      address: typeof parsed.address === "string" ? parsed.address : "",
      birthInfo: typeof parsed.birthInfo === "string" ? parsed.birthInfo : "",
      updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0,
    };
  } catch {
    return null;
  }
}

export function saveProfileDraft(
  email: string,
  draft: Omit<ProfileDraft, "updatedAt">
): void {
  if (typeof window === "undefined" || !email.trim()) return;
  try {
    const payload: ProfileDraft = {
      name: draft.name,
      phone: draft.phone,
      address: draft.address,
      birthInfo: draft.birthInfo,
      updatedAt: Date.now(),
    };
    window.localStorage.setItem(getDraftKey(email), JSON.stringify(payload));
  } catch {
    // Abaikan jika penyimpanan lokal penuh atau diblokir
  }
}

export function clearProfileDraft(email: string): void {
  if (typeof window === "undefined" || !email.trim()) return;
  try {
    window.localStorage.removeItem(getDraftKey(email));
  } catch {
    // Abaikan error penyimpanan lokal
  }
}

/**
 * Mengompres foto kamera HP berukuran besar agar aman melewati batas 2MB di serverless.
 */
export async function compressImageIfNeeded(
  file: File,
  maxDimension = 1400,
  maxBytes = 750 * 1024
): Promise<File> {
  if (typeof window === "undefined" || file.size <= maxBytes) {
    return file;
  }

  try {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Gagal memuat gambar"));
        el.src = objectUrl;
      });

      const scale = Math.min(
        1,
        maxDimension / Math.max(img.naturalWidth, img.naturalHeight, 1)
      );
      const targetWidth = Math.max(1, Math.round(img.naturalWidth * scale));
      const targetHeight = Math.max(1, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.82)
      );
      if (!blob || blob.size >= file.size) return file;

      const baseName = file.name.replace(/\.[^.]+$/, "") || "upload";
      return new File([blob], `${baseName}.jpg`, {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  } catch {
    return file;
  }
}
