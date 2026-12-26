import { PrismaClient } from "@prisma/client";
import { INITIAL_GADGETS } from "./catalog-data";

const prisma = new PrismaClient();

async function main() {
  const forceReset = process.argv.includes("--force");

  if (forceReset) {
    await prisma.rental.deleteMany();
    await prisma.gadget.deleteMany();
    await prisma.gadget.createMany({ data: INITIAL_GADGETS });
    console.log(`Berhasil reset & seed ${INITIAL_GADGETS.length} unit gadget.`);
    return;
  }

  const existing = await prisma.gadget.findMany({
    select: { id: true, model: true, imageUrl: true },
  });
  const existingByModel = new Map(
    existing.map((g) => [g.model.trim().toLowerCase(), g])
  );

  const missing = INITIAL_GADGETS.filter(
    (g) => !existingByModel.has(g.model.trim().toLowerCase())
  );

  if (missing.length > 0) {
    await prisma.gadget.createMany({ data: missing });
    console.log(`Berhasil menambahkan ${missing.length} unit gadget baru.`);
  }

  // Perbarui thumbnail SVG lama ke foto produk asli secara idempoten
  let upgradedCount = 0;
  for (const seedItem of INITIAL_GADGETS) {
    const current = existingByModel.get(seedItem.model.trim().toLowerCase());
    if (
      current &&
      current.imageUrl?.toLowerCase().endsWith(".svg") &&
      !seedItem.imageUrl.toLowerCase().endsWith(".svg")
    ) {
      await prisma.gadget.update({
        where: { id: current.id },
        data: { imageUrl: seedItem.imageUrl },
      });
      upgradedCount++;
    }
  }

  if (upgradedCount > 0) {
    console.log(
      `Berhasil memperbarui ${upgradedCount} gambar gadget dari SVG ke foto asli.`
    );
  }

  if (missing.length === 0 && upgradedCount === 0) {
    console.log(
      `Semua gadget katalog (${existing.length} unit) sudah lengkap dengan foto asli, melewati seed.`
    );
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
