"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export function NavLinks({
  session,
  hasCustomer,
  variant = "desktop",
}: {
  session: boolean;
  hasCustomer?: boolean;
  variant?: "desktop" | "mobile";
}) {
  const pathname = usePathname();
  const navContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const links = [
    {
      href: "/",
      label: "Beranda",
      mobileLabel: "Beranda",
      isActive: pathname === "/",
    },
    {
      href: "/katalog",
      label: "Katalog Gadget",
      mobileLabel: "Katalog",
      isActive: pathname === "/katalog" || pathname.startsWith("/rent/"),
    },
    ...(hasCustomer
      ? [
          {
            href: "/pesanan-saya",
            label: "Pesanan Saya",
            mobileLabel: "Pesanan",
            isActive: pathname === "/pesanan-saya",
          },
        ]
      : []),
    {
      href: "/promo",
      label: "Promo",
      mobileLabel: "Promo",
      isActive: pathname === "/promo",
    },
    {
      href: "/cara-sewa",
      label: "Cara Sewa",
      mobileLabel: "Cara Sewa",
      isActive: pathname === "/cara-sewa",
    },
  ];

  const activeHref = links.find((l) => l.isActive)?.href ?? "";

  const updatePill = useCallback(() => {
    if (variant !== "desktop") return;
    const activeEl = activeHref ? itemRefs.current[activeHref] : null;
    if (!activeEl) {
      setPillStyle((prev) =>
        prev.opacity === 0 ? prev : { left: 0, width: 0, opacity: 0 }
      );
      return;
    }
    setPillStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      opacity: 1,
    });
  }, [activeHref, variant]);

  useEffect(() => {
    if (variant !== "desktop") return;
    const frameId = requestAnimationFrame(updatePill);
    window.addEventListener("resize", updatePill, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", updatePill);
    };
  }, [updatePill, hasCustomer, variant]);

  if (variant === "mobile") {
    return (
      <nav aria-label="Navigasi utama" className="w-full overflow-x-auto no-scrollbar">
        <div className="min-w-full inline-flex items-center justify-between gap-1 rounded-xl bg-slate-100/80 dark:bg-slate-900/90 p-1 border border-slate-200/70 dark:border-slate-800">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={link.isActive ? "page" : undefined}
              className={`px-2.5 py-1.5 text-[11px] rounded-lg transition-colors duration-200 whitespace-nowrap text-center flex-1 ${
                link.isActive
                  ? "bg-white dark:bg-slate-800 text-[var(--ink)] font-bold shadow-xs border border-slate-200/80 dark:border-slate-700"
                  : "text-[var(--muted)] hover:text-[var(--ink)] font-medium border border-transparent"
              }`}
            >
              {link.mobileLabel}
            </Link>
          ))}
        </div>
      </nav>
    );
  }

  return (
    <nav aria-label="Navigasi utama" className="flex items-center gap-2 min-w-0">
      <div
        ref={navContainerRef}
        className="relative flex items-center gap-1 max-w-none rounded-xl bg-slate-100/80 dark:bg-slate-900/90 p-1 border border-slate-200/70 dark:border-slate-800"
      >
        {/* Sliding pill indikator tab aktif */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 rounded-lg bg-white dark:bg-slate-800 shadow-xs border border-slate-200/80 dark:border-slate-700 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            left: pillStyle.left,
            width: pillStyle.width,
            opacity: pillStyle.opacity,
          }}
        />
        {links.map((link) => (
          <Link
            key={link.label}
            ref={(el) => {
              itemRefs.current[link.href] = el;
            }}
            href={link.href}
            className={`relative z-10 px-3 py-1.5 text-xs sm:text-sm rounded-lg transition-colors duration-200 whitespace-nowrap ${
              link.isActive
                ? "text-[var(--ink)] font-bold"
                : "text-[var(--muted)] hover:text-[var(--ink)] font-medium"
            }`}
          >
            {link.label}
          </Link>
        ))}
      </div>

      {!hasCustomer && (
        <Link
          href={session ? "/admin" : "/login"}
          className={`btn-sheen px-3.5 py-2 text-xs sm:text-sm rounded-xl whitespace-nowrap ${
            pathname.startsWith("/admin") || pathname === "/login"
              ? "bg-[var(--cta)] text-white shadow-xs font-bold"
              : "bg-[var(--cta)] text-white hover:bg-[var(--accent)] shadow-xs font-semibold"
          }`}
        >
          {session ? "Dashboard Admin" : "Masuk"}
        </Link>
      )}
    </nav>
  );
}
