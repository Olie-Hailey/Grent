export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Mengizinkan hanya path relatif aman, URL https, atau data URI gambar.
 */
export function isSafeMediaUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  if (trimmed.startsWith("https://")) return true;
  if (/^data:image\/[a-zA-Z0-9.+-]+;base64,/.test(trimmed)) return true;
  return false;
}

/**
 * Membersihkan input teks opsional dan membatasi panjang maksimal.
 * Mengembalikan undefined jika field tidak dikirim.
 */
export function cleanOptionalText(
  value: unknown,
  maxLen: number
): string | undefined {
  if (value === undefined || value === null) return undefined;
  return String(value).trim().slice(0, maxLen);
}
