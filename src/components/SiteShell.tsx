"use client";

import { usePathname } from "next/navigation";
import { ReactNode } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { ScrollProgressBar } from "@/components/ScrollProgressBar";

type SiteShellProps = {
  navbar: ReactNode;
  footer: ReactNode;
  whatsapp: ReactNode;
  children: ReactNode;
};

export function SiteShell({
  navbar,
  footer,
  whatsapp,
  children,
}: SiteShellProps) {
  const pathname = usePathname();
  const isInvoice = pathname?.startsWith("/invoice");

  if (isInvoice) {
    return (
      <ThemeProvider>
        <ToastProvider>
          <main className="min-h-screen w-full bg-slate-100/70 print:bg-white flex flex-col items-center justify-start py-4 sm:py-8 px-2 sm:px-4 print:p-0 print:m-0 print:block">
            {children}
          </main>
        </ToastProvider>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-xl focus:bg-[var(--cta)] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white focus:shadow-lg"
        >
          Lewati ke konten utama
        </a>
        <ScrollProgressBar />
        {navbar}
        <main id="main-content" tabIndex={-1} className="flex-1 w-full overflow-x-clip pb-20 sm:pb-0 outline-none">
          {children}
        </main>
        {footer}
        {whatsapp}
      </ToastProvider>
    </ThemeProvider>
  );
}
