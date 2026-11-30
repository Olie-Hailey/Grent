import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, getCustomerSession, getSession } from "@/lib/auth";
import { calculateRentalPrice, daysBetween } from "@/lib/utils";
import { getCustomerProfileByEmail } from "@/lib/customer-profile";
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
            "Pemesanan gagal: Pelanggan wajib login akun Google terlebih dahulu untuk mencegah pemesanan fiktif.",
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

    if (cleanPhone.length < 8 || cleanPhone.length > 20) {
      return NextResponse.json(
        { error: "Format nomor telepon tidak valid (8–20 karakter)." },
        { status: 400 }
      );
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return NextResponse.json({ error: "Tanggal tidak valid" }, { status: 400 });
    }

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    if (start < startOfToday) {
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

    if (deliveryMethod === "DELIVERY" && !String(deliveryAddress || "").trim()) {
      return NextResponse.json(
        { error: "Alamat pengantaran wajib diisi untuk metode kurir." },
        { status: 400 }
      );
    }

    const days = daysBetween(start, end);
    let effectivePkg: "HARIAN" | "MINGGUAN" | "BULANAN" =
      rentalPackage === "BULANAN" || rentalPackage === "MINGGUAN"
        ? rentalPackage
        : "HARIAN";

    if (days >= 30 && effectivePkg === "HARIAN") {
      effectivePkg = "BULANAN";
    } else if (days >= 7 && days < 30 && effectivePkg === "HARIAN") {
      effectivePkg = "MINGGUAN";
    }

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

      const { total: totalPrice } = calculateRentalPrice(
        gadget.dailyPrice,
        days,
        effectivePkg,
        gadget.weeklyPrice,
        gadget.monthlyPrice
      );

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
          deliveryAddress:
            deliveryMethod === "DELIVERY" ? String(deliveryAddress).trim() : null,
          paymentMethod: paymentMethod === "QRIS" ? "QRIS" : "CASH",
          paymentStatus: "UNPAID",
          expiresAt,
          totalPrice,
          notes: notes ? String(notes).trim() : null,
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
