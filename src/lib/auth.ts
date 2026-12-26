import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { randomBytes, scryptSync, timingSafeEqual } from "crypto";

export const SESSION_COOKIE = "irent_session";
export const CUSTOMER_COOKIE = "grent_customer_session";
export const OAUTH_STATE_COOKIE = "grent_oauth_state";

export type SessionPayload = {
  role: "admin";
  username: string;
};

export type CustomerPayload = {
  role: "customer";
  sub: string;
  name: string;
  email: string;
  image?: string;
  membershipPlan?: string;
};

function getSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET harus di-set (min. 16 karakter)");
  }
  return new TextEncoder().encode(secret);
}

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@staffadmin.id",
    username: process.env.ADMIN_USERNAME || "admin",
    password: process.env.ADMIN_PASSWORD || "admin123",
  };
}

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(inputPass: string, stored: string): boolean {
  if (stored.startsWith("scrypt:")) {
    const [, salt, hexHash] = stored.split(":");
    if (!salt || !hexHash) return false;
    try {
      const derived = scryptSync(inputPass, salt, 64);
      const expected = Buffer.from(hexHash, "hex");
      if (derived.length !== expected.length) return false;
      return timingSafeEqual(derived, expected);
    } catch {
      return false;
    }
  }
  return safeEqual(inputPass, stored);
}

export function isValidStaffAdminLogin(identifier: string, pass: string): boolean {
  const creds = getAdminCredentials();
  const storedPassword = process.env.ADMIN_PASSWORD_HASH || creds.password;
  if (!verifyPassword(pass, storedPassword)) return false;

  const clean = identifier.trim().toLowerCase();
  return clean === creds.email.toLowerCase() || clean === creds.username.toLowerCase();
}

export async function createSessionToken(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.role !== "admin" || typeof payload.username !== "string") {
      return null;
    }
    return { role: "admin", username: payload.username };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAdminApi(): Promise<SessionPayload | Response> {
  const session = await getSession();
  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return session;
}

// ================= CUSTOMER GOOGLE AUTH =================

export async function createCustomerSessionToken(payload: CustomerPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(getSecret());
}

export async function verifyCustomerSessionToken(token: string): Promise<CustomerPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    if (payload.role !== "customer" || typeof payload.email !== "string") {
      return null;
    }
    return {
      role: "customer",
      sub: String(payload.sub || ""),
      name: String(payload.name || "Customer"),
      email: String(payload.email || ""),
      image: typeof payload.image === "string" ? payload.image : undefined,
      membershipPlan:
        typeof payload.membershipPlan === "string"
          ? payload.membershipPlan
          : undefined,
    };
  } catch {
    return null;
  }
}

export async function getCustomerSession(): Promise<CustomerPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;
  return verifyCustomerSessionToken(token);
}

/**
 * Mengecek apakah kredensial Google OAuth asli sudah tersedia di environment.
 */
export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

/**
 * Mengecek apakah mode akun demo pelanggan diizinkan.
 */
export function isDemoLoginEnabled(): boolean {
  return (
    process.env.NODE_ENV !== "production" ||
    process.env.ALLOW_DEMO_LOGIN === "true"
  );
}

/**
 * Menentukan origin aplikasi secara aman di balik reverse proxy (mis. Vercel).
 */
export function getAppOrigin(request: Request): string {
  const configured = (
    process.env.APP_URL ||
    process.env.NEXT_PUBLIC_APP_URL ||
    ""
  )
    .trim()
    .replace(/\/+$/, "");
  if (configured) {
    return configured;
  }

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  if (forwardedHost) {
    const forwardedProto =
      request.headers
        .get("x-forwarded-proto")
        ?.split(",")[0]
        ?.trim() || "https";
    return `${forwardedProto}://${forwardedHost}`;
  }

  return new URL(request.url).origin;
}

/**
 * Menghasilkan Redirect URI callback Google OAuth sesuai domain aktif.
 */
export function getGoogleRedirectUri(request: Request): string {
  return `${getAppOrigin(request)}/api/auth/google/callback`;
}
