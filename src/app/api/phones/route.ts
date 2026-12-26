import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/upload";
import { isSafeMediaUrl } from "@/lib/profile-validation";

export async function GET() {
  const gadgets = await prisma.gadget.findMany({
    where: { isActive: true },
    orderBy: { dailyPrice: "desc" },
  });

  return NextResponse.json(gadgets);
}

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  try {
    const contentType = request.headers.get("content-type") || "";
    let model: string;
    let category = "Smartphone";
    let storage: string;
    let color: string;
    let dailyPrice: number;
    let weeklyPrice: number | null = null;
    let monthlyPrice: number | null = null;
    let stock: number;
    let description: string;
    let imageEmoji = "📱";
    let imageUrl: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      model = String(form.get("model") || "");
      category = String(form.get("category") || "Smartphone");
      storage = String(form.get("storage") || "");
      color = String(form.get("color") || "");
      dailyPrice = Number(form.get("dailyPrice"));
      weeklyPrice = form.get("weeklyPrice") ? Number(form.get("weeklyPrice")) : null;
      monthlyPrice = form.get("monthlyPrice") ? Number(form.get("monthlyPrice")) : null;
      stock = Number(form.get("stock") ?? 1);
      description = String(form.get("description") || "");
      imageEmoji = String(form.get("imageEmoji") || "📱");

      const file = form.get("image");
      if (file instanceof File && file.size > 0) {
        imageUrl = await saveUploadedImage(file);
      }
    } else {
      const body = await request.json();
      model = String(body.model || "");
      category = String(body.category || "Smartphone");
      storage = String(body.storage || "");
      color = String(body.color || "");
      dailyPrice = Number(body.dailyPrice);
      weeklyPrice = body.weeklyPrice != null ? Number(body.weeklyPrice) : null;
      monthlyPrice = body.monthlyPrice != null ? Number(body.monthlyPrice) : null;
      stock = Number(body.stock ?? 1);
      description = String(body.description || "");
      imageEmoji = String(body.imageEmoji || "📱");
      imageUrl = body.imageUrl ? String(body.imageUrl).trim() : null;
      if (imageUrl && !isSafeMediaUrl(imageUrl)) {
        return NextResponse.json(
          { error: "URL gambar gadget tidak valid." },
          { status: 400 },
        );
      }
    }

    if (!model || !storage || !color || !description) {
      return NextResponse.json(
        { error: "Field wajib: model, storage, color, dailyPrice, description" },
        { status: 400 },
      );
    }

    if (!Number.isFinite(dailyPrice) || dailyPrice <= 0) {
      return NextResponse.json(
        { error: "Tarif harian harus berupa angka lebih dari 0." },
        { status: 400 },
      );
    }

    if (weeklyPrice !== null && (!Number.isFinite(weeklyPrice) || weeklyPrice <= 0)) {
      return NextResponse.json(
        { error: "Tarif mingguan harus berupa angka lebih dari 0." },
        { status: 400 },
      );
    }

    if (monthlyPrice !== null && (!Number.isFinite(monthlyPrice) || monthlyPrice <= 0)) {
      return NextResponse.json(
        { error: "Tarif bulanan harus berupa angka lebih dari 0." },
        { status: 400 },
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { error: "Stok harus berupa bilangan bulat minimal 0." },
        { status: 400 },
      );
    }

    const gadget = await prisma.gadget.create({
      data: {
        model: model.trim(),
        category: category.trim(),
        storage: storage.trim(),
        color: color.trim(),
        dailyPrice: Math.round(dailyPrice),
        weeklyPrice: weeklyPrice !== null ? Math.round(weeklyPrice) : null,
        monthlyPrice: monthlyPrice !== null ? Math.round(monthlyPrice) : null,
        stock,
        description: description.trim(),
        imageEmoji,
        imageUrl,
      },
    });

    return NextResponse.json(gadget, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal menambah gadget";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
