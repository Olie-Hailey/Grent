import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  CUSTOMER_COOKIE,
  OAUTH_STATE_COOKIE,
  SESSION_COOKIE,
  createCustomerSessionToken,
  getAdminCredentials,
  getAppOrigin,
  getGoogleRedirectUri,
  isGoogleOAuthConfigured,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  getCustomerProfileByEmail,
  upsertCustomerProfile,
} from "@/lib/customer-profile";

function redirectWithClearState(url: URL) {
  const res = NextResponse.redirect(url);
  res.cookies.delete(OAUTH_STATE_COOKIE);
  return res;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const oauthError = searchParams.get("error");
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const origin = getAppOrigin(request);

  if (oauthError) {
    const codeKey =
      oauthError === "access_denied"
        ? "GoogleAccessDenied"
        : "GoogleAuthFailed";
    return redirectWithClearState(
      new URL(`/login?error=${codeKey}`, origin)
    );
  }

  let nextUrl = "/";
  let stateNonce = "";
  if (state) {
    try {
      const decoded = JSON.parse(Buffer.from(state, "base64url").toString("utf-8"));
      if (
        decoded.next &&
        typeof decoded.next === "string" &&
        decoded.next.startsWith("/") &&
        !decoded.next.startsWith("//")
      ) {
        nextUrl = decoded.next;
      }
      if (typeof decoded.nonce === "string") {
        stateNonce = decoded.nonce;
      }
    } catch {
      // Abaikan format state rusak; validasi nonce di bawah akan menolak request
    }
  }

  const cookieStore = await cookies();
  const expectedNonce = cookieStore.get(OAUTH_STATE_COOKIE)?.value;
  if (!expectedNonce || !stateNonce || expectedNonce !== stateNonce) {
    return redirectWithClearState(
      new URL("/login?error=InvalidOAuthState", origin)
    );
  }

  if (!code) {
    return redirectWithClearState(
      new URL("/login?error=GoogleAuthFailed", origin)
    );
  }

  if (!isGoogleOAuthConfigured()) {
    return redirectWithClearState(
      new URL("/login?error=GoogleNotConfigured", origin)
    );
  }

  const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!.trim();

  try {
    const redirectUri = getGoogleRedirectUri(request);

    // 1. Tukar auth code dengan access token
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      throw new Error("Gagal menukar kode otorisasi Google");
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;
    if (typeof accessToken !== "string" || !accessToken) {
      throw new Error("Access token Google tidak ditemukan");
    }

    // 2. Ambil profil user Google
    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userRes.ok) {
      throw new Error("Gagal mengambil profil akun Google");
    }

    const profile = await userRes.json();
    if (typeof profile.email !== "string" || !profile.email.trim()) {
      return redirectWithClearState(
        new URL("/login?error=GoogleAuthFailed", origin)
      );
    }

    const cleanEmail = profile.email.trim().toLowerCase();
    if (cleanEmail === getAdminCredentials().email.toLowerCase()) {
      return redirectWithClearState(
        new URL("/login?error=AdminUseStaffLogin", origin)
      );
    }

    const googleName =
      typeof profile.name === "string" && profile.name.trim()
        ? profile.name.trim().slice(0, 80)
        : cleanEmail.split("@")[0];
    const googlePicture =
      typeof profile.picture === "string" && profile.picture.startsWith("https://")
        ? profile.picture
        : undefined;

    // 3. Sinkronkan profil dasar ke database tanpa menimpa data KTP/profil user
    let existing = null;
    let activeMembershipPlan: string | undefined;
    try {
      const [profileResult, memberAccount] = await Promise.all([
        getCustomerProfileByEmail(cleanEmail),
        prisma.memberAccount.findUnique({
          where: { email: cleanEmail },
          select: { membershipPlan: true, status: true },
        }),
      ]);
      existing = profileResult;
      if (memberAccount && memberAccount.status === "ACTIVE") {
        activeMembershipPlan = memberAccount.membershipPlan;
      }
      if (!existing) {
        existing = await upsertCustomerProfile({
          email: cleanEmail,
          name: googleName,
          avatarUrl: googlePicture,
        });
      } else if (!existing.avatarUrl && googlePicture) {
        existing = await upsertCustomerProfile({
          email: cleanEmail,
          name: existing.name,
          avatarUrl: googlePicture,
        });
      }
    } catch {
      // Login tetap dilanjutkan meski sinkronisasi profil database sedang terganggu
    }

    const sessionToken = await createCustomerSessionToken({
      role: "customer",
      sub: typeof profile.sub === "string" && profile.sub ? profile.sub : `google_${Date.now()}`,
      name: existing?.name || googleName,
      email: cleanEmail,
      image: existing?.avatarUrl || googlePicture || undefined,
      membershipPlan: activeMembershipPlan,
    });

    const response = NextResponse.redirect(new URL(nextUrl, origin));
    response.cookies.delete(OAUTH_STATE_COOKIE);
    response.cookies.set(CUSTOMER_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 hari
    });
    response.cookies.set(SESSION_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });

    return response;
  } catch {
    return redirectWithClearState(
      new URL("/login?error=GoogleCallbackError", origin)
    );
  }
}
