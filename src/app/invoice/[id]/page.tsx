import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCustomerSession, getSession } from "@/lib/auth";
import { InvoiceView } from "@/components/InvoiceView";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Invoice Sewa Gadget — Grent",
  description: "Lembar invoice resmi penyewaan gadget Grent untuk verifikasi serah terima unit di toko.",
};

type Params = { params: Promise<{ id: string }> };

export default async function InvoicePage({ params }: Params) {
  const { id } = await params;
  const [adminSession, customerSession] = await Promise.all([
    getSession(),
    getCustomerSession(),
  ]);

  if (!adminSession && !customerSession) {
    redirect(`/login?next=/invoice/${id}`);
  }

  const rental = await prisma.rental.findUnique({
    where: { id },
    include: { gadget: true },
  });

  if (!rental) {
    notFound();
  }

  if (
    !adminSession &&
    customerSession &&
    rental.customerEmail.trim().toLowerCase() !== customerSession.email.trim().toLowerCase()
  ) {
    return (
      <div className="mx-auto w-full max-w-lg py-12 px-4">
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900 bg-[var(--surface)] p-6 text-center shadow-sm space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
            Akses Ditolak (403)
          </p>
          <h1 className="text-xl font-extrabold text-[var(--ink)]">
            Akses Invoice Ditolak
          </h1>
          <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
            Invoice ini hanya dapat diakses oleh pemilik pesanan atau admin Grent.
          </p>
          <div className="pt-2">
            <Link
              href="/pesanan-saya"
              className="btn-sheen inline-block rounded-xl bg-[var(--cta)] px-5 py-2.5 text-xs font-bold text-white"
            >
              Kembali ke Pesanan Saya
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto print:max-w-none print:w-full print:m-0 print:p-0">
      <InvoiceView rental={rental} />
    </div>
  );
}
