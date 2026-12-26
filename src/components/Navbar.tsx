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
      {/* Baris Utama */}
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-[family-name:var(--font-display)] text-lg sm:text-2xl font-black tracking-tight text-[var(--ink)] flex items-center gap-2 sm:gap-2.5 group shrink-0"
        >
          <div
            data-light-surface="true"
            className="relative h-8 w-8 sm:h-9 sm:w-9 overflow-hidden rounded-xl bg-white shadow-xs border border-[var(--line)] transition duration-200 group-hover:scale-105 group-hover:border-emerald-300"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="Grent Logo"
              width={36}
              height={36}
              className="h-full w-full object-contain p-0.5"
            />
          </div>
          <span className="tracking-tight text-lg sm:text-2xl font-black">Grent</span>
        </Link>

        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 shrink-0">
          <div className="hidden md:flex items-center">
            <NavLinks
              session={Boolean(session)}
              hasCustomer={Boolean(customer)}
              variant="desktop"
            />
          </div>

          {!customer && (
            <Link
              href={session ? "/admin" : "/login"}
              className="md:hidden btn-sheen px-3 py-1.5 text-xs rounded-xl bg-[var(--cta)] text-white hover:bg-[var(--accent)] shadow-xs font-semibold whitespace-nowrap"
            >
              {session ? "Dashboard Admin" : "Masuk"}
            </Link>
          )}

          <ThemeToggle />
          {customer && <UserMenu customer={customer} />}
          {session && !customer && <AdminMenu admin={adminProfile} />}
        </div>
      </div>

      {/* Baris Navigasi Khusus HP */}
      <div className="md:hidden border-t border-[var(--line)]/70 px-3 py-1.5">
        <NavLinks
          session={Boolean(session)}
          hasCustomer={Boolean(customer)}
          variant="mobile"
        />
      </div>
    </header>
  );
}
