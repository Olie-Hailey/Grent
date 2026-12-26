import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { WhatsAppFloating } from "@/components/WhatsAppFloating";
import { SiteShell } from "@/components/SiteShell";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl = (
  process.env.APP_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "https://grent-three.vercel.app"
).trim();

const siteTitle = "Grent — Rental Gadget (Laptop, Smartphone & Tablet)";
const siteDescription =
  "Sewa gadget berkualitas (Laptop, MacBook, iPhone, Tablet) harian, mingguan, dan bulanan dengan mudah, cepat, dan terpercaya.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteTitle,
  description: siteDescription,
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Grent Gadget Rental",
    title: siteTitle,
    description: siteDescription,
    images: [
      {
        url: "/logo.png",
        width: 256,
        height: 256,
        alt: "Grent Gadget Rental",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${plusJakarta.variable} h-full antialiased scroll-smooth`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('grent-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans text-[var(--ink)]">
        <SiteShell
          navbar={<Navbar />}
          footer={
            <footer className="mt-16 border-t border-[var(--line)] bg-white/80 backdrop-blur-sm print:hidden">
              <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Kolom 1: Brand */}
                  <div className="sm:col-span-2 lg:col-span-2 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div data-light-surface="true" className="h-8 w-8 overflow-hidden rounded-xl bg-white shadow-xs border border-[var(--line)] p-0.5">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src="/logo.png"
                          alt="Grent Logo"
                          width={32}
                          height={32}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <span className="text-lg font-black tracking-tight text-[var(--ink)]">
                        Grent
                      </span>
                    </div>
                    <p className="max-w-sm text-xs leading-relaxed text-[var(--muted)]">
                      Layanan sewa laptop, MacBook, iPhone, dan iPad siap pakai untuk kuliah, kerja, event, maupun liburan. Unit terawat dengan proses cepat &amp; transparan.
                    </p>
                  </div>

                  {/* Kolom 2: Navigasi Cepat */}
                  <div className="space-y-2.5 text-xs">
                    <p className="font-bold uppercase tracking-wider text-[var(--ink)]">
                      Menu Navigasi
                    </p>
                    <ul className="space-y-2 text-[var(--muted)]">
                      <li>
                        <Link href="/" className="hover:text-[var(--accent)] transition">
                          Beranda
                        </Link>
                      </li>
                      <li>
                        <Link href="/katalog" className="hover:text-[var(--accent)] transition">
                          Katalog Gadget
                        </Link>
                      </li>
                      <li>
                        <Link href="/promo" className="hover:text-[var(--accent)] transition">
                          Paket &amp; Promo Hemat
                        </Link>
                      </li>
                      <li>
                        <Link href="/cara-sewa" className="hover:text-[var(--accent)] transition">
                          Cara Sewa &amp; Syarat
                        </Link>
                      </li>
                    </ul>
                  </div>

                  {/* Kolom 3: Kontak & Jam Buka */}
                  <div className="space-y-2.5 text-xs">
                    <p className="font-bold uppercase tracking-wider text-[var(--ink)]">
                      Layanan Pelanggan
                    </p>
                    <p className="text-[var(--muted)] leading-relaxed">
                      Jl. Margonda Raya No. 525, Pondok Cina, Kota Depok
                    </p>
                    <p className="text-emerald-700 font-semibold">
                      Buka Setiap Hari: 09.30 – 19.30 WIB
                    </p>
                  </div>
                </div>

                <div className="mt-8 border-t border-[var(--line)]/70 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--muted)]">
                  <p>© {new Date().getFullYear()} Grent Gadget Rental. Hak cipta dilindungi.</p>
                  <p>Sewa Harian · Mingguan · Bulanan</p>
                </div>
              </div>
            </footer>
          }
          whatsapp={<WhatsAppFloating />}
        >
          {children}
        </SiteShell>
      </body>
    </html>
  );
}
