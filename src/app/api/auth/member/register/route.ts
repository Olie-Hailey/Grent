import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  SESSION_COOKIE,
  createCustomerSessionToken,
  getAdminCredentials,
  hashPassword,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getMembershipPlan } from "@/lib/membership";
import { upsertCustomerProfile } from "@/lib/customer-profile";
import { EMAIL_PATTERN } from "@/lib/profile-validation";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");
    const confirmPassword =
      body.confirmPassword === undefined ? undefined : String(body.confirmPassword);
    const planId = String(body.planId || "");

    if (!name || !email || !phone || !password) {
      return NextResponse.json(
        { error: "Semua kolom pendaftaran member wajib diisi." },
        { status: 400 }
      );
    }

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Nama lengkap harus antara 2 hingga 80 karakter." },
        { status: 400 }
      );
    }

    if (!EMAIL_PATTERN.test(email) || email.length > 120) {
      return NextResponse.json(
        { error: "Format email tidak valid." },
        { status: 400 }
      );
    }

    if (phone.length < 8 || phone.length > 25) {
      return NextResponse.json(
        { error: "Nomor HP / WhatsApp tidak valid (minimal 8 digit)." },
        { status: 400 }
      );
    }

    if (password.length < 6 || password.length > 100) {
      return NextResponse.json(
        { error: "Password minimal 6 karakter." },
        { status: 400 }
      );
    }

    if (confirmPassword !== undefined && confirmPassword !== password) {
      return NextResponse.json(
        { error: "Konfirmasi password tidak cocok." },
        { status: 400 }
      );
    }

    const plan = getMembershipPlan(planId);
    if (!plan) {
      return NextResponse.json(
        { error: "Paket membership tidak valid." },
        { status: 400 }
      );
    }

    if (email === getAdminCredentials().email.toLowerCase()) {
      return NextResponse.json(
        { error: "Email ini khusus untuk akun Staff Admin." },
        { status: 403 }
      );
    }

    const existing = await prisma.memberAccount.findUnique({
      where: { email },
    });
    if (existing) {
      return NextResponse.json(
        {
          error:
            "Email sudah terdaftar sebagai Member Grent. Silakan masuk melalui tab Masuk.",
        },
        { status: 409 }
      );
    }

    const created = await prisma.memberAccount.create({
      data: {
        email,
        name,
        phone,
        passwordHash: hashPassword(password),
        membershipPlan: plan.id,
        monthlyPrice: plan.monthlyPrice,
        status: "ACTIVE",
      },
    });

    await upsertCustomerProfile({ email, name, phone });

    const token = await createCustomerSessionToken({
      role: "customer",
      sub: created.id,
      name: created.name,
      email: created.email,
      membershipPlan: plan.id,
    });

    const response = NextResponse.json(
      {
        ok: true,
        member: {
          id: created.id,
          name: created.name,
          email: created.email,
          membershipPlan: plan.id,
          planName: plan.name,
          monthlyPrice: plan.monthlyPrice,
        },
      },
      { status: 201 }
    );

    response.cookies.set(CUSTOMER_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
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
    return NextResponse.json(
      { error: "Gagal membuat akun member. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
