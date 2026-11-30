import { NextResponse } from "next/server";
import { RentalStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdminApi, getSession, getCustomerSession } from "@/lib/auth";
import { expireOverdueRentals } from "@/lib/rental-lifecycle";

type Params = { params: Promise<{ id: string }> };

const allowedStatuses = new Set<string>(Object.values(RentalStatus));

export async function GET(_request: Request, { params }: Params) {
  try {
    const [adminSession, customerSession] = await Promise.all([
      getSession(),
      getCustomerSession(),
    ]);

    if (!adminSession && !customerSession) {
      return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
    }

    const { id } = await params;
    const rental = await prisma.rental.findUnique({
      where: { id },
      include: { gadget: true },
    });
    if (!rental) {
      return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
    }

    if (
      !adminSession &&
      customerSession &&
      rental.customerEmail.trim().toLowerCase() !== customerSession.email.trim().toLowerCase()
    ) {
      return NextResponse.json(
        { error: "Anda tidak memiliki akses ke pesanan ini" },
        { status: 403 }
      );
    }

    return NextResponse.json({ ...rental, phone: rental.gadget });
  } catch {
    return NextResponse.json({ error: "Gagal mengambil data rental" }, { status: 500 });
  }
}

// Customer / Admin Konfirmasi Pembayaran QRIS
export async function POST(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => ({}));

    if (body.action === "confirm_qris_payment") {
      const [adminSession, customerSession] = await Promise.all([
        getSession(),
        getCustomerSession(),
      ]);

      if (!adminSession && !customerSession) {
        return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
      }

      const existing = await prisma.rental.findUnique({ where: { id } });
      if (!existing) {
        return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
      }

      if (
        !adminSession &&
        customerSession &&
        existing.customerEmail.trim().toLowerCase() !== customerSession.email.trim().toLowerCase()
      ) {
        return NextResponse.json(
          { error: "Anda tidak memiliki akses untuk mengonfirmasi pesanan ini" },
          { status: 403 }
        );
      }

      if (existing.paymentMethod !== "QRIS") {
        return NextResponse.json(
          { error: "Pesanan ini tidak menggunakan metode pembayaran QRIS." },
          { status: 400 }
        );
      }

      if (existing.paymentStatus === "PAID") {
        return NextResponse.json(
          { error: "Pembayaran pesanan ini sudah berstatus lunas." },
          { status: 400 }
        );
      }

      if (existing.status !== "PENDING") {
        return NextResponse.json(
          { error: "Pesanan tidak berada pada status menunggu pembayaran." },
          { status: 400 }
        );
      }

      if (existing.expiresAt && existing.expiresAt < new Date()) {
        await expireOverdueRentals();
        return NextResponse.json(
          { error: "Batas waktu pembayaran QRIS 24 jam telah berakhir." },
          { status: 400 }
        );
      }

      const updated = await prisma.rental.update({
        where: { id },
        data: {
          paymentStatus: "PAID",
          status: "APPROVED",
        },
        include: { gadget: true },
      });

      return NextResponse.json({
        ok: true,
        message: "Pembayaran QRIS berhasil diverifikasi",
        rental: { ...updated, phone: updated.gadget },
      });
    }

    if (body.action === "cancel_booking") {
      const existing = await prisma.rental.findUnique({ where: { id } });
      if (!existing) {
        return NextResponse.json({ error: "Booking tidak ditemukan" }, { status: 404 });
      }

      const [adminSession, customerSession] = await Promise.all([
        getSession(),
        getCustomerSession(),
      ]);

      if (!adminSession && !customerSession) {
        return NextResponse.json({ error: "Silakan login terlebih dahulu" }, { status: 401 });
      }

      if (!adminSession && customerSession) {
        if (existing.customerEmail.trim().toLowerCase() !== customerSession.email.trim().toLowerCase()) {
          return NextResponse.json(
            { error: "Anda tidak memiliki akses untuk membatalkan pesanan ini" },
            { status: 403 }
          );
        }
      }

      if (existing.status !== "PENDING") {
        return NextResponse.json(
          { error: "Hanya pesanan yang masih menunggu konfirmasi (PENDING) yang dapat dibatalkan" },
          { status: 400 }
        );
      }

      const updated = await prisma.$transaction(async (tx) => {
        const cancelled = await tx.rental.update({
          where: { id },
          data: { status: "CANCELLED" },
          include: { gadget: true },
        });

        await tx.gadget.update({
          where: { id: existing.gadgetId },
          data: { stock: { increment: 1 } },
        });

        return cancelled;
      });

      return NextResponse.json({
        ok: true,
        message: "Pesanan berhasil dibatalkan dan unit telah dikembalikan ke stok",
        rental: { ...updated, phone: updated.gadget },
      });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Gagal memproses pembayaran" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireAdminApi();
  if (auth instanceof Response) return auth;

  try {
    const { id } = await params;
    const body = await request.json();
    const status = body.status as string | undefined;
    const paymentStatus = body.paymentStatus as string | undefined;
    const notes = typeof body.notes === "string" ? body.notes : undefined;

    const existing = await prisma.rental.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Rental tidak ditemukan" }, { status: 404 });
    }

    const dataToUpdate: { status?: RentalStatus; paymentStatus?: string; notes?: string } = {};

    if (notes !== undefined) {
      dataToUpdate.notes = notes;
    }

    if (paymentStatus === "PAID") {
      dataToUpdate.paymentStatus = "PAID";
      // Otomatis ubah status menjadi APPROVED (Dibayar) jika sebelumnya PENDING
      if (existing.status === "PENDING") {
        dataToUpdate.status = "APPROVED";
      }
    } else if (paymentStatus === "UNPAID") {
      dataToUpdate.paymentStatus = "UNPAID";
    }

    if (status) {
      if (!allowedStatuses.has(status)) {
        return NextResponse.json({ error: "Status tidak valid" }, { status: 400 });
      }
      dataToUpdate.status = status as RentalStatus;
      if (status === "APPROVED" || status === "ACTIVE") {
        dataToUpdate.paymentStatus = "PAID";
      }
    }

    const rental = await prisma.$transaction(async (tx) => {
      const nextStatus = dataToUpdate.status || existing.status;
      const wasReleased = existing.status === "CANCELLED" || existing.status === "COMPLETED";
      const willBeReleased = nextStatus === "CANCELLED" || nextStatus === "COMPLETED";

      const shouldRestock = !wasReleased && willBeReleased;
      const shouldConsumeStock = wasReleased && !willBeReleased;

      if (shouldConsumeStock) {
        const gadget = await tx.gadget.findUnique({
          where: { id: existing.gadgetId },
          select: { stock: true },
        });
        if (!gadget || gadget.stock < 1) {
          throw new Error("OUT_OF_STOCK");
        }
      }

      const updated = await tx.rental.update({
        where: { id },
        data: dataToUpdate,
        include: { gadget: true },
      });

      if (shouldRestock) {
        await tx.gadget.update({
          where: { id: existing.gadgetId },
          data: { stock: { increment: 1 } },
        });
      } else if (shouldConsumeStock) {
        await tx.gadget.update({
          where: { id: existing.gadgetId },
          data: { stock: { decrement: 1 } },
        });
      }

      return updated;
    });

    return NextResponse.json({ ...rental, phone: rental.gadget });
  } catch (err) {
    if (err instanceof Error && err.message === "OUT_OF_STOCK") {
      return NextResponse.json(
        { error: "Tidak dapat mengaktifkan kembali pesanan karena stok unit sedang habis." },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Gagal memperbarui status rental" }, { status: 500 });
  }
}
