import { redirect } from "next/navigation";
import { getCustomerSession } from "@/lib/auth";
import { getCustomerProfileByEmail } from "@/lib/customer-profile";
import { CustomerProfileForm } from "@/components/CustomerProfileForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Profil Saya — Grent",
  description: "Kelola data profil dan identitas akun penyewa gadget Grent.",
};

type Props = {
  searchParams: Promise<{ next?: string }>;
};

export default async function ProfilePage({ searchParams }: Props) {
  const customer = await getCustomerSession();
  const { next: nextUrl } = await searchParams;

  if (!customer) {
    redirect(`/login?next=${encodeURIComponent(nextUrl || "/profile")}`);
  }

  const profile = await getCustomerProfileByEmail(customer.email);

  return (
    <div className="mx-auto w-full max-w-7xl px-3.5 py-4 sm:px-6 sm:py-6 lg:px-8 animate-fade-up">
      <div className="mb-4 sm:mb-6 rounded-2xl sm:rounded-3xl border border-[var(--line)] bg-white/85 backdrop-blur-sm p-4 sm:p-6 shadow-[0_4px_20px_rgba(15,23,42,0.03)]">
        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
          Data Identitas &amp; KYC
        </span>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-black tracking-tight text-[var(--ink)] mt-1.5">
          Profil Saya
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[var(--muted)]">
          Kelola informasi diri dan dokumen verifikasi e-KTP akun Anda
        </p>
      </div>

      <CustomerProfileForm
        customer={customer}
        initialProfile={profile}
        nextUrl={nextUrl}
      />
    </div>
  );
}
