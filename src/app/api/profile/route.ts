import { NextResponse } from "next/server";
import { getCustomerSession } from "@/lib/auth";
import { getCustomerProfileByEmail, upsertCustomerProfile } from "@/lib/customer-profile";
import { cleanOptionalText, isSafeMediaUrl } from "@/lib/profile-validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await getCustomerProfileByEmail(customer.email);
    return NextResponse.json({ profile });
  } catch {
    return NextResponse.json({ error: "Gagal mengambil data profil" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const customer = await getCustomerSession();
    if (!customer) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name = cleanOptionalText(body.name, 80);
    const phone = cleanOptionalText(body.phone, 30);
    const address = cleanOptionalText(body.address, 300);
    const birthInfo = cleanOptionalText(body.birthInfo, 120);
    const idCardUrl = cleanOptionalText(body.idCardUrl, 4_000_000);
    const avatarUrl = cleanOptionalText(body.avatarUrl, 4_000_000);

    if (avatarUrl !== undefined && !isSafeMediaUrl(avatarUrl)) {
      return NextResponse.json(
        { error: "URL foto profil tidak valid" },
        { status: 400 }
      );
    }

    if (idCardUrl !== undefined && !isSafeMediaUrl(idCardUrl)) {
      return NextResponse.json(
        { error: "URL foto e-KTP tidak valid" },
        { status: 400 }
      );
    }

    const profile = await upsertCustomerProfile({
      email: customer.email,
      name: name || customer.name,
      phone,
      address,
      birthInfo,
      idCardUrl,
      avatarUrl: avatarUrl || customer.image || "",
    });

    return NextResponse.json({ ok: true, profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Gagal memperbarui profil" },
      { status: 500 }
    );
  }
}
