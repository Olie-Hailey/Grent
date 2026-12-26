import { NextResponse } from "next/server";
import {
  CUSTOMER_COOKIE,
  SESSION_COOKIE,
  createCustomerSessionToken,
  createSessionToken,
  isValidStaffAdminLogin,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body.email || "").trim();
    const password = String(body.password || "");

    if (!email || !password.trim()) {
      return NextResponse.json(
        { error: "Email dan password wajib diisi keduanya." },
        { status: 400 }
      );
    }

    // 1. Jalur Staff Admin
    if (isValidStaffAdminLogin(email, password)) {
      const token = await createSessionToken({
        role: "admin",
        username: email,
      });

      const response = NextResponse.json({
        ok: true,
        role: "admin",
        redirectTo: "/admin",
      });
      response.cookies.set(SESSION_COOKIE, token, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
      response.cookies.set(CUSTOMER_COOKIE, "", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 0,
      });
      return response;
    }

    // 2. Jalur Member Langganan Grent
    const normalizedEmail = email.toLowerCase();
    const member = await prisma.memberAccount.findUnique({
      where: { email: normalizedEmail },
    });

    if (
      member &&
      member.status === "ACTIVE" &&
      verifyPassword(password, member.passwordHash)
    ) {
      const token = await createCustomerSessionToken({
        role: "customer",
        sub: member.id,
        name: member.name,
        email: member.email,
        membershipPlan: member.membershipPlan,
      });

      const response = NextResponse.json({
        ok: true,
        role: "member",
        member: {
          name: member.name,
          email: member.email,
          membershipPlan: member.membershipPlan,
        },
      });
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
    }

    return NextResponse.json(
      {
        error:
          "Email atau password salah. Login email khusus untuk Staff Admin dan Member Langganan Grent.",
      },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "Gagal memproses login. Silakan coba lagi." },
      { status: 500 }
    );
  }
}
