import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  createCustomerSessionToken,
  getAdminCredentials,
} from "@/lib/auth";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    // Blokir login demo tanpa OAuth di mode produksi kecuali diizinkan eksplisit
    if (
      process.env.NODE_ENV === "production" &&
      process.env.ALLOW_DEMO_LOGIN !== "true"
    ) {
      return NextResponse.json(
        {
          error:
            "Login simulasi dinonaktifkan di mode produksi. Gunakan tombol Login dengan Google.",
        },
        { status: 403 },
      );
    }

    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const name = String(body.name || "Customer Grent").trim().slice(0, 80);
    const rawImage = typeof body.image === "string" ? body.image.trim() : "";
    const image =
      rawImage.startsWith("https://") || rawImage.startsWith("/")
        ? rawImage
        : undefined;
    const sub = body.sub ? String(body.sub).slice(0, 64) : `cust_${Date.now()}`;

    if (!email || email.length > 120 || !EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { error: "Format email tidak valid" },
        { status: 400 },
      );
    }

    if (email === getAdminCredentials().email.toLowerCase()) {
      return NextResponse.json(
        { error: "Email staff admin tidak dapat masuk lewat jalur pelanggan" },
        { status: 403 },
      );
    }

    const token = await createCustomerSessionToken({
      role: "customer",
      sub,
      name,
      email,
      image,
    });

    const response = NextResponse.json({
      ok: true,
      customer: { name, email, image },
    });

    response.cookies.set(CUSTOMER_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 hari
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses sesi login customer" },
      { status: 500 },
    );
  }
}
