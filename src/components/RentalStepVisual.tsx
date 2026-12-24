/**
 * Ilustrasi UI mini untuk setiap slide langkah cara sewa di halaman /cara-sewa.
 */
export function RentalStepVisual({ stepIndex }: { stepIndex: number }) {
  if (stepIndex === 0) {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-slate-50/90 dark:bg-slate-900/80 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--muted)]">
          <span>Katalog Gadget Grent</span>
          <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/70 dark:border-emerald-800/70 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
            Unit Siap Pakai
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { name: "MacBook Pro 14 M3", spec: "18GB · 512GB", price: "Rp 250.000", tag: "Laptop" },
            { name: "iPhone 16 Pro", spec: "256GB · Titanium", price: "Rp 180.000", tag: "Smartphone" },
          ].map((item) => (
            <div
              key={item.name}
              className="rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 p-3.5 shadow-2xs space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-md bg-slate-100 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-bold text-[var(--ink)]">
                  {item.tag}
                </span>
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                  Tersedia
                </span>
              </div>
              <div>
                <p className="text-xs font-extrabold text-[var(--ink)]">{item.name}</p>
                <p className="text-[11px] text-[var(--muted)]">{item.spec}</p>
              </div>
              <div className="flex items-center justify-between border-t border-[var(--line)]/70 pt-2">
                <span className="text-xs font-black text-[var(--accent)]">
                  {item.price}
                  <span className="text-[10px] font-medium text-[var(--muted)]"> /hari</span>
                </span>
                <span className="rounded-lg bg-[var(--cta)] px-2 py-1 text-[10px] font-bold text-white">
                  Pilih
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stepIndex === 1) {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-slate-50/90 dark:bg-slate-900/80 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--muted)]">
          <span>Pilih Paket Durasi</span>
          <span className="text-[10px] font-bold text-[var(--accent)]">Diskon Otomatis</span>
        </div>
        <div className="grid gap-2.5">
          {[
            { name: "Harian", range: "1 – 6 hari", badge: "Normal", active: false },
            { name: "Mingguan", range: "7 – 29 hari", badge: "Hemat 15%", active: true },
            { name: "Bulanan", range: "30+ hari", badge: "Hemat s/d 35%", active: false },
          ].map((pkg) => (
            <div
              key={pkg.name}
              className={`flex items-center justify-between rounded-xl border p-3.5 transition ${
                pkg.active
                  ? "border-emerald-500 bg-emerald-50/70 dark:bg-emerald-950/40 shadow-2xs"
                  : "border-[var(--line)] bg-white dark:bg-slate-800"
              }`}
            >
              <div>
                <p className="text-xs font-extrabold text-[var(--ink)]">{pkg.name}</p>
                <p className="text-[11px] text-[var(--muted)]">Durasi {pkg.range}</p>
              </div>
              <span
                className={`rounded-md px-2 py-0.5 text-[10px] font-bold ${
                  pkg.active
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-100 dark:bg-slate-700 text-[var(--muted)]"
                }`}
              >
                {pkg.badge}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-3.5 py-2.5 text-xs">
          <span className="text-[var(--muted)] font-medium">Estimasi otomatis</span>
          <span className="font-black text-emerald-700 dark:text-emerald-400">Hemat 15%</span>
        </div>
      </div>
    );
  }

  if (stepIndex === 2) {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-slate-50/90 dark:bg-slate-900/80 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--muted)]">
          <span>Formulir &amp; Verifikasi</span>
          <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
            Data Aman
          </span>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 p-4 space-y-2.5 text-xs">
          {[
            { label: "Identitas e-KTP", value: "Terverifikasi", done: true },
            { label: "Tanggal Mulai & Selesai", value: "Terjadwal", done: true },
            { label: "Metode Pembayaran", value: "QRIS / Tunai", done: true },
          ].map((row) => (
            <div
              key={row.label}
              className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-900/60 px-3 py-2 border border-[var(--line)]/60"
            >
              <span className="text-[11px] font-semibold text-[var(--ink)]">{row.label}</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                {row.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (stepIndex === 3) {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-slate-50/90 dark:bg-slate-900/80 p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[var(--muted)]">
          <span>Opsi Serah Terima</span>
          <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">
            Proses ~10 Menit
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 p-4 space-y-1.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10l9-7 9 7v10a2 2 0 01-2 2H5a2 2 0 01-2-2V10z" />
              </svg>
            </span>
            <p className="text-xs font-extrabold text-[var(--ink)]">Ambil di Toko</p>
            <p className="text-[11px] text-[var(--muted)]">Jl. Margonda Raya No. 525, Depok</p>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 p-4 space-y-1.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10m10 0H3m10 0h2m4 0a2 2 0 11-4 0m4 0h2v-5l-3-3h-4v8" />
              </svg>
            </span>
            <p className="text-xs font-extrabold text-[var(--ink)]">Antar-Jemput</p>
            <p className="text-[11px] text-[var(--muted)]">Gratis ongkir Depok min. 3 hari</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-emerald-200/80 dark:border-emerald-800/70 bg-emerald-50/60 dark:bg-emerald-950/30 p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="text-emerald-900 dark:text-emerald-200">Status Pengembalian</span>
        <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white">
          SELESAI
        </span>
      </div>
      <div className="rounded-xl border border-emerald-200/70 dark:border-emerald-800/60 bg-white dark:bg-slate-800 p-4 space-y-2.5">
        {["Cek fisik & kelengkapan lolos", "Unit dikembalikan tepat waktu"].map((text) => (
          <div key={text} className="flex items-center gap-2 text-xs text-[var(--ink)]">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300">
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </span>
            <span className="font-medium">{text}</span>
          </div>
        ))}
        <div className="mt-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-center text-white">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-100">
            Jaminan Penyewa
          </p>
          <p className="text-sm font-black">Deposit Kembali Utuh 100%</p>
        </div>
      </div>
    </div>
  );
}
