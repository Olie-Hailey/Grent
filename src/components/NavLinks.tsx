"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export function NavLinks({
  session,
  hasCustomer,
}: {
  session: boolean;
  hasCustomer?: boolean;
}) {
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState<string>("");
  const navContainerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    if (pathname !== "/") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(`#${entry.target.id}`);
          }
        }
      },
      {
        rootMargin: "-20% 0px -60% 0px",
        threshold: 0,
      }
    );

    const promoEl = document.getElementById("promo");
    const caraSewaEl = document.getElementById("cara-sewa");
    const lokasiEl = document.getElementById("lokasi");

    if (promoEl) observer.observe(promoEl);
    if (caraSewaEl) observer.observe(caraSewaEl);
    if (lokasiEl) observer.observe(lokasiEl);

    const handleScroll = () => {
      if (window.scrollY < 200) {
        setActiveSection("");
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pathname]);

  const links = [
    {
      href: "/",
      label: "Beranda",
      isActive: pathname === "/" && !activeSection,
    },
    {
      href: "/katalog",
      label: "Katalog Gadget",
      isActive: pathname === "/katalog" || pathname.startsWith("/rent/"),
    },
    ...(hasCustomer
      ? [
          {
            href: "/pesanan-saya",
            label: "Pesanan Saya",
            isActive: pathname === "/pesanan-saya",
          },
        ]
      : []),
    {
      href: "/#promo",
      label: "Promo",
      isActive: pathname === "/" && activeSection === "#promo",
    },
    {
      href: "/#cara-sewa",
      label: "Cara Sewa",
      isActive: pathname === "/" && activeSection === "#cara-sewa",
    },
  ];

  const activeHref = links.find((l) => l.isActive)?.href ?? "";

  const updatePill = useCallback(() => {
    const activeEl = activeHref ? itemRefs.current[activeHref] : null;
    if (!activeEl) {
      setPillStyle((prev) => (prev.opacity === 0 ? prev : { left: 0, width: 0, opacity: 0 }));
      return;
    }
    setPillStyle({
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
      opacity: 1,
    });
  }, [activeHref]);

  useEffect(() => {
    const frameId = requestAnimationFrame(updatePill);
    window.addEventListener("resize", updatePill, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", updatePill);
    };
  }, [updatePill, hasCustomer]);

  return (
    <nav className="flex items-center gap-2 min-w-0">
      <div
        ref={navContainerRef}
        className="relative flex items-center gap-1 overflow-x-auto max-w-[55vw] sm:max-w-none rounded-xl bg-slate-100/80 dark:bg-slate-900/90 p-1 border border-slate-200/70 dark:border-slate-800"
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
            onClick={() => {
              if (link.href.startsWith("/#")) {
                setActiveSection(link.href.replace("/", ""));
              } else if (link.href === "/") {
                setActiveSection("");
              }
            }}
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
