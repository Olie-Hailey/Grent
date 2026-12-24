import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getAdminProfile, updateAdminProfile } from "@/lib/admin-profile";
import {
  EMAIL_PATTERN,
  cleanOptionalText,
  isSafeMediaUrl,
} from "@/lib/profile-validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAdminApi();
    if (auth instanceof Response) return auth;

    const profile = await getAdminProfile(auth.username);
    return NextResponse.json({ ok: true, profile });
  } catch {
    return NextResponse.json({ error: "Gagal mengambil profil admin" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAdminApi();
    if (auth instanceof Response) return auth;

    const body = await request.json();
    const name = cleanOptionalText(body.name, 80);
    const email = cleanOptionalText(body.email, 120);
    const phone = cleanOptionalText(body.phone, 30);
    const role = cleanOptionalText(body.role, 80);
    const branch = cleanOptionalText(body.branch, 120);
    const avatarUrl = cleanOptionalText(body.avatarUrl, 4_000_000);

    if (email && !EMAIL_PATTERN.test(email)) {
      return NextResponse.json(
        { error: "Format email admin tidak valid" },
        { status: 400 }
      );
    }

    if (avatarUrl !== undefined && !isSafeMediaUrl(avatarUrl)) {
      return NextResponse.json(
        { error: "URL foto profil admin tidak valid" },
        { status: 400 }
      );
    }

    const updated = await updateAdminProfile({
      username: auth.username,
      name: name || "",
      email,
      phone,
      role,
      branch,
      avatarUrl,
    });

    return NextResponse.json({ ok: true, profile: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui profil admin" },
      { status: 500 }
    );
  }
}
