import { prisma } from "@/lib/prisma";

/**
 * Format tanggal singkat Bahasa Indonesia untuk pesan validasi jadwal.
 */
export function formatShortDateID(date: Date): string {
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Membatalkan otomatis pesanan PENDING yang belum dibayar melewati batas 24 jam (expiresAt)
 * dan mengembalikan stok gadget secara transaksional tanpa restock ganda.
 */
export async function expireOverdueRentals(): Promise<number> {
  const now = new Date();
  const overdue = await prisma.rental.findMany({
    where: {
      status: "PENDING",
      paymentStatus: "UNPAID",
      expiresAt: { lt: now },
    },
    select: {
      id: true,
      gadgetId: true,
      notes: true,
    },
  });

  if (overdue.length === 0) {
    return 0;
  }

  const cancelledCount = await prisma.$transaction(async (tx) => {
    let count = 0;

    for (const item of overdue) {
      const notePrefix = item.notes ? `${item.notes} | ` : "";
      const updated = await tx.rental.updateMany({
        where: {
          id: item.id,
          status: "PENDING",
          paymentStatus: "UNPAID",
        },
        data: {
          status: "CANCELLED",
          notes: `${notePrefix}Dibatalkan otomatis: batas pembayaran 24 jam terlewati.`,
        },
      });

      if (updated.count > 0) {
        await tx.gadget.update({
          where: { id: item.gadgetId },
          data: { stock: { increment: 1 } },
        });
        count += 1;
      }
    }

    return count;
  });

  return cancelledCount;
}
