import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/upload";
import { isSafeMediaUrl } from "@/lib/profile-validation";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const gadget = await prisma.gadget.findUnique({ where: { id } });

  if (!gadget || !gadget.isActive) {
    return NextResponse.json({ error: "Gadget tidak ditemukan" }, { status: 404 });
  }

  return NextResponse.json(gadget);
}

export async function PUT(request: Request, { params }: Params) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  try {
    const { id } = await params;
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const data: Record<string, string | number | boolean | null> = {};

      for (const key of ["model", "category", "storage", "color", "description", "imageEmoji"] as const) {
        const value = form.get(key);
        if (value != null && String(value) !== "") {
          data[key] = String(value);
        }
      }
      if (form.get("dailyPrice") != null) {
        const val = Number(form.get("dailyPrice"));
        if (!Number.isFinite(val) || val <= 0) {
          return NextResponse.json({ error: "Tarif harian harus berupa angka lebih dari 0." }, { status: 400 });
        }
        data.dailyPrice = Math.round(val);
      }
      if (form.get("weeklyPrice") != null) {
        const raw = String(form.get("weeklyPrice")).trim();
        if (raw === "") {
          data.weeklyPrice = null;
        } else {
          const val = Number(raw);
          if (!Number.isFinite(val) || val <= 0) {
            return NextResponse.json({ error: "Tarif mingguan harus berupa angka lebih dari 0." }, { status: 400 });
          }
          data.weeklyPrice = Math.round(val);
        }
      }
      if (form.get("monthlyPrice") != null) {
        const raw = String(form.get("monthlyPrice")).trim();
        if (raw === "") {
          data.monthlyPrice = null;
        } else {
          const val = Number(raw);
          if (!Number.isFinite(val) || val <= 0) {
            return NextResponse.json({ error: "Tarif bulanan harus berupa angka lebih dari 0." }, { status: 400 });
          }
          data.monthlyPrice = Math.round(val);
        }
      }
      if (form.get("stock") != null) {
        const val = Number(form.get("stock"));
        if (!Number.isInteger(val) || val < 0) {
          return NextResponse.json({ error: "Stok harus berupa bilangan bulat minimal 0." }, { status: 400 });
        }
        data.stock = val;
      }
      if (form.get("isActive") != null) data.isActive = String(form.get("isActive")) === "true";

      const file = form.get("image");
      if (file instanceof File && file.size > 0) {
        data.imageUrl = await saveUploadedImage(file);
      }

      const gadget = await prisma.gadget.update({ where: { id }, data });
      return NextResponse.json(gadget);
    }

    const body = await request.json();
    let dailyPrice: number | undefined;
    if (body.dailyPrice !== undefined) {
      dailyPrice = Number(body.dailyPrice);
      if (!Number.isFinite(dailyPrice) || dailyPrice <= 0) {
        return NextResponse.json({ error: "Tarif harian harus berupa angka lebih dari 0." }, { status: 400 });
      }
      dailyPrice = Math.round(dailyPrice);
    }

    let weeklyPrice: number | null | undefined;
    if (body.weeklyPrice !== undefined) {
      if (body.weeklyPrice === null || String(body.weeklyPrice).trim() === "") {
        weeklyPrice = null;
      } else {
        const val = Number(body.weeklyPrice);
        if (!Number.isFinite(val) || val <= 0) {
          return NextResponse.json({ error: "Tarif mingguan harus berupa angka lebih dari 0." }, { status: 400 });
        }
        weeklyPrice = Math.round(val);
      }
    }

    let monthlyPrice: number | null | undefined;
    if (body.monthlyPrice !== undefined) {
      if (body.monthlyPrice === null || String(body.monthlyPrice).trim() === "") {
        monthlyPrice = null;
      } else {
        const val = Number(body.monthlyPrice);
        if (!Number.isFinite(val) || val <= 0) {
          return NextResponse.json({ error: "Tarif bulanan harus berupa angka lebih dari 0." }, { status: 400 });
        }
        monthlyPrice = Math.round(val);
      }
    }

    let stock: number | undefined;
    if (body.stock !== undefined) {
      stock = Number(body.stock);
      if (!Number.isInteger(stock) || stock < 0) {
        return NextResponse.json({ error: "Stok harus berupa bilangan bulat minimal 0." }, { status: 400 });
      }
    }

    let imageUrl: string | undefined;
    if (body.imageUrl !== undefined) {
      const cleanedUrl = String(body.imageUrl).trim();
      if (cleanedUrl && !isSafeMediaUrl(cleanedUrl)) {
        return NextResponse.json(
          { error: "URL gambar gadget tidak valid." },
          { status: 400 },
        );
      }
      imageUrl = cleanedUrl;
    }

    const gadget = await prisma.gadget.update({
      where: { id },
      data: {
        model: body.model !== undefined ? String(body.model) : undefined,
        category: body.category !== undefined ? String(body.category) : undefined,
        storage: body.storage !== undefined ? String(body.storage) : undefined,
        color: body.color !== undefined ? String(body.color) : undefined,
        dailyPrice,
        weeklyPrice,
        monthlyPrice,
        stock,
        description:
          body.description !== undefined ? String(body.description) : undefined,
        imageEmoji:
          body.imageEmoji !== undefined ? String(body.imageEmoji) : undefined,
        imageUrl,
        isActive: body.isActive !== undefined ? Boolean(body.isActive) : undefined,
      },
    });

    return NextResponse.json(gadget);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Gagal memperbarui gadget";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  try {
    const { id } = await params;
    const gadget = await prisma.gadget.update({
      where: { id },
      data: { isActive: false },
    });
    return NextResponse.json(gadget);
  } catch {
    return NextResponse.json({ error: "Gagal menghapus gadget" }, { status: 500 });
  }
}
