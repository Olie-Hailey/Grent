import Link from "next/link";
import { getSession, getCustomerSession } from "@/lib/auth";
import { getAdminProfile } from "@/lib/admin-profile";
import { NavLinks } from "@/components/NavLinks";
import { UserMenu } from "@/components/UserMenu";
import { AdminMenu } from "@/components/AdminMenu";
import { ThemeToggle } from "@/components/ThemeProvider";

export async function Navbar() {
  const [session, customer] = await Promise.all([
    getSession(),
    getCustomerSession(),
  ]);

  const adminProfile = session ? await getAdminProfile(session.username) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)]/80 bg-white/85 dark:bg-[#0f172a]/85 backdrop-blur-xl shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-all">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-2xl font-black tracking-tight text-[var(--ink)] flex items-center gap-2.5 group shrink-0"
        >
          <div data-light-surface="true" className="relative h-9 w-9 overflow-hidden rounded-xl bg-white shadow-xs border border-[var(--line)] transition duration-200 group-hover:scale-105 group-hover:border-emerald-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Grent Logo"
              width={36}
              height={36}
              className="h-full w-full object-contain p-0.5"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="tracking-tight text-xl sm:text-2xl font-black">Grent</span>
            <span className="text-[10px] sm:text-xs font-bold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/70 rounded-md">
              Gadget
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <NavLinks session={Boolean(session)} hasCustomer={Boolean(customer)} />
          <ThemeToggle />
          {customer && <UserMenu customer={customer} />}
          {session && !customer && <AdminMenu admin={adminProfile} />}
        </div>
      </div>
    </header>
  );
}
