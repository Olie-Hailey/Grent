import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center px-4 py-20 text-center sm:px-6 animate-fade-up">
      <div className="w-full rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 sm:p-12 shadow-[0_8px_30px_rgba(15,23,42,0.04)]">
        <span className="inline-block rounded-full border border-emerald-200/80 bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
          Error 404
        </span>
        <h1 className="mt-4 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold tracking-tight text-[var(--ink)]">
          Halaman Tidak Ditemukan
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--muted)]">
          Maaf, halaman atau unit yang kamu cari sudah dipindahkan, tidak aktif, atau alamat tautannya keliru.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="btn-sheen rounded-xl bg-[var(--cta)] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[var(--accent)]"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/katalog"
            className="btn-tactile rounded-xl border border-[var(--line)] bg-white px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
          >
            Buka Katalog Gadget
          </Link>
        </div>
      </div>
    </div>
  );
}
