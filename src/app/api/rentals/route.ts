import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, getCustomerSession, getSession } from "@/lib/auth";
import {
  applyExtraDiscounts,
  calculateRentalPrice,
  daysBetween,
  toDateInputValue,
} from "@/lib/utils";
import { getCustomerProfileByEmail } from "@/lib/customer-profile";
import { getMembershipDiscountPercent } from "@/lib/membership";
import { evaluatePromoCode } from "@/lib/promo-schedule";
import { expireOverdueRentals, formatShortDateID } from "@/lib/rental-lifecycle";

class BookingConflictError extends Error {
  statusCode: number;
  constructor(message: string, statusCode = 409) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function GET() {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  await expireOverdueRentals();

  const rentals = await prisma.rental.findMany({
    include: { gadget: true },
    orderBy: { createdAt: "desc" },
  });

  const formatted = rentals.map((r) => ({
    ...r,
    phone: r.gadget, // kompatibilitas ke belakang
  }));

  return NextResponse.json(formatted);
}

export async function POST(request: Request) {
  try {
    // Wajib Login untuk Menghindari Pemesanan Iseng/Fiktif
    const [customer, adminSession] = await Promise.all([
      getCustomerSession(),
      getSession(),
    ]);

    if (!customer && !adminSession) {
      return NextResponse.json(
        {
          error:
            "Pemesanan gagal: Pelanggan wajib login terlebih dahulu untuk mencegah pemesanan fiktif.",
        },
        { status: 401 }
      );
    }

    // Bebaskan dulu pesanan yang lewat batas bayar 24 jam agar stok akurat
    await expireOverdueRentals();

    // Wajib melengkapi data profil diri & foto KTP sebelum memesan
    if (customer) {
      const profile = await getCustomerProfileByEmail(customer.email);
      if (!profile || !profile.isCompleted) {
        return NextResponse.json(
          {
            error:
              "Profil Anda belum lengkap. Sesuai ketentuan, Anda wajib melengkapi data diri (Foto KTP, Nama, Alamat, TTL, No HP) sebelum memesan.",
          },
          { status: 400 }
        );
      }
    }

    const body = await request.json();
    const gadgetId = String(body.gadgetId || body.phoneId || "").trim();
    const cleanName = String(body.customerName || "").trim();
    const cleanPhone = String(body.customerPhone || "").trim();
    // Paksa email pelanggan dari sesi login agar tidak bisa dipalsukan lewat body
    const resolvedEmail = customer
      ? customer.email.trim().toLowerCase()
      : String(body.customerEmail || "").trim().toLowerCase();
    const {
      startDate,
      endDate,
      rentalPackage = "HARIAN",
      deliveryMethod = "PICKUP",
      deliveryAddress,
      paymentMethod = "CASH",
      promoCode = "",
      notes,
    } = body;

    if (
      !gadgetId ||
      !cleanName ||
      !cleanPhone ||
      !resolvedEmail ||
      !startDate ||
      !endDate
    ) {
      return NextResponse.json(
        { error: "Lengkapi semua field wajib booking" },
        { status: 400 }
      );
    }

    if (cleanName.length < 2 || cleanName.length > 80) {
      return NextResponse.json(
        { error: "Nama lengkap harus antara 2 hingga 80 karakter." },
        { status: 400 }
      );
    }

    if (cleanPhone.length < 8 || cleanPhone.length > 20) {
      return NextResponse.json(
        { error: "Format nomor telepon tidak valid (8–20 karakter)." },
        { status: 400 }
      );
    }

    const cleanAddress =
      deliveryMethod === "DELIVERY" ? String(deliveryAddress || "").trim() : "";
    if (deliveryMethod === "DELIVERY" && !cleanAddress) {
      return NextResponse.json(
        { error: "Alamat pengantaran wajib diisi untuk metode kurir." },
        { status: 400 }
      );
    }
    if (cleanAddress.length > 300) {
      return NextResponse.json(
        { error: "Alamat pengantaran maksimal 300 karakter." },
        { status: 400 }
      );
    }

    const rawNotes = notes ? String(notes).trim() : "";
    if (rawNotes.length > 500) {
      return NextResponse.json(
        { error: "Catatan tambahan maksimal 500 karakter." },
        { status: 400 }
      );
    }

    const startDateStr = String(startDate).trim().slice(0, 10);
    const endDateStr = String(endDate).trim().slice(0, 10);
    const start = new Date(startDateStr);
    const end = new Date(endDateStr);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return NextResponse.json({ error: "Tanggal tidak valid" }, { status: 400 });
    }

    const todayWib = toDateInputValue(new Date());
    if (startDateStr < todayWib) {
      return NextResponse.json(
        { error: "Tanggal mulai sewa tidak boleh di masa lalu." },
        { status: 400 }
      );
    }

    if (end <= start) {
      return NextResponse.json(
        { error: "Tanggal selesai harus setelah tanggal mulai" },
        { status: 400 }
      );
    }

    const days = daysBetween(start, end);
    if (days > 365) {
      return NextResponse.json(
        { error: "Durasi sewa maksimal 365 hari per transaksi." },
        { status: 400 }
      );
    }

    let effectivePkg: "HARIAN" | "MINGGUAN" | "BULANAN" =
      rentalPackage === "BULANAN" || rentalPackage === "MINGGUAN"
        ? rentalPackage
        : "HARIAN";

    if (days >= 30 && effectivePkg === "HARIAN") {
      effectivePkg = "BULANAN";
    } else if (days >= 7 && days < 30 && effectivePkg === "HARIAN") {
      effectivePkg = "MINGGUAN";
    }

    const cleanPromoCode = String(promoCode || "").trim();
    const promoCheck = evaluatePromoCode(cleanPromoCode, {
      days,
      startDate: startDateStr,
      rentalPackage: effectivePkg,
    });
    if (cleanPromoCode && !promoCheck.valid) {
      return NextResponse.json(
        { error: promoCheck.error || "Kode promo tidak valid." },
        { status: 400 }
      );
    }

    // Ambil diskon member aktif dari database (atau fallback sesi customer)
    const memberAccount = customer
      ? await prisma.memberAccount.findUnique({
          where: { email: resolvedEmail },
          select: { membershipPlan: true, status: true },
        })
      : null;
    const activeMembershipPlan =
      memberAccount && memberAccount.status === "ACTIVE"
        ? memberAccount.membershipPlan
        : customer?.membershipPlan;
    const memberDiscountPercent = getMembershipDiscountPercent(activeMembershipPlan);

    // Masa kadaluarsa pembayaran: 24 jam dari pemesanan
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const rental = await prisma.$transaction(async (tx) => {
      const gadget = await tx.gadget.findUnique({ where: { id: gadgetId } });
      if (!gadget || !gadget.isActive) {
        throw new BookingConflictError("Gadget tidak ditemukan", 404);
      }

      if (gadget.stock < 1) {
        throw new BookingConflictError("Stok gadget habis", 400);
      }

      // Validasi anti double-booking (cek rentang tanggal bertumpuk) di sisi server
      const overlapping = await tx.rental.findFirst({
        where: {
          gadgetId,
          status: { in: ["PENDING", "APPROVED", "ACTIVE"] },
          startDate: { lt: end },
          endDate: { gt: start },
        },
        select: { id: true, startDate: true, endDate: true },
      });

      if (overlapping) {
        throw new BookingConflictError(
          `Jadwal sewa bertabrakan: unit ini sudah dipesan pada periode ${formatShortDateID(
            overlapping.startDate
          )} s.d. ${formatShortDateID(
            overlapping.endDate
          )}. Silakan pilih rentang tanggal lain.`,
          409
        );
      }

      const { total: baseTotal } = calculateRentalPrice(
        gadget.dailyPrice,
        days,
        effectivePkg,
        gadget.weeklyPrice,
        gadget.monthlyPrice
      );

      const { finalTotal } = applyExtraDiscounts(
        baseTotal,
        memberDiscountPercent,
        promoCheck.discountPercent
      );

      const noteTags: string[] = [];
      if (memberDiscountPercent > 0) {
        noteTags.push(`[Diskon Member ${memberDiscountPercent}%]`);
      }
      if (promoCheck.discountPercent > 0 && promoCheck.code) {
        noteTags.push(`[Promo ${promoCheck.code} -${promoCheck.discountPercent}%]`);
      }
      const finalNotes = [rawNotes, ...noteTags].filter(Boolean).join(" ").trim() || null;

      const created = await tx.rental.create({
        data: {
          gadgetId,
          customerName: cleanName,
          customerPhone: cleanPhone,
          customerEmail: resolvedEmail,
          startDate: start,
          endDate: end,
          rentalPackage: effectivePkg,
          deliveryMethod: deliveryMethod === "DELIVERY" ? "DELIVERY" : "PICKUP",
          deliveryAddress: deliveryMethod === "DELIVERY" ? cleanAddress : null,
          paymentMethod: paymentMethod === "QRIS" ? "QRIS" : "CASH",
          paymentStatus: "UNPAID",
          expiresAt,
          totalPrice: finalTotal,
          notes: finalNotes,
          status: "PENDING",
        },
        include: { gadget: true },
      });

      await tx.gadget.update({
        where: { id: gadgetId },
        data: { stock: { decrement: 1 } },
      });

      return {
        ...created,
        phone: created.gadget, // kompatibilitas ke belakang
      };
    });

    return NextResponse.json(rental, { status: 201 });
  } catch (error) {
    if (error instanceof BookingConflictError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json({ error: "Gagal membuat booking" }, { status: 500 });
  }
}
