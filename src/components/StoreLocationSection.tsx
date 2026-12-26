import { WhatsAppButton } from "@/components/WhatsAppButton";

export function StoreLocationSection() {
  return (
    <section className="my-16 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
      <div className="mb-8 text-center max-w-xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
          Toko Fisik &amp; Layanan
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          Lokasi &amp; Kontak Grent
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Kunjungi toko kami langsung atau pesan online dengan layanan antar-jemput ke alamat Anda.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="card-hover rounded-2xl border border-[var(--line)] bg-slate-50/70 p-6 hover:bg-white">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200/70 text-slate-700 mb-3 shadow-2xs">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)]">
            Alamat Toko
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            Rukan Grand Taman Melati, Jl. Margonda Raya No. 525, Pondok Cina, Kota Depok, Jawa Barat 16423.
          </p>
          <div className="mt-4">
            <a
              href="https://maps.google.com/?q=Margonda+Raya+Depok"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1"
            >
              Buka di Google Maps ↗
            </a>
          </div>
        </div>

        <div className="card-hover rounded-2xl border border-[var(--line)] bg-slate-50/70 p-6 hover:bg-white">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200/70 text-slate-700 mb-3 shadow-2xs">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)]">
            Jam Operasional
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-[var(--muted)]">
            <strong>Senin – Minggu:</strong> 09.30 – 19.30 WIB
          </p>
          <p className="mt-1 text-xs text-emerald-600 font-semibold">
            ✓ Buka setiap hari termasuk tanggal merah &amp; hari libur.
          </p>
          <p className="mt-3 text-xs text-[var(--muted)]">
            Tersedia area parkir motor &amp; mobil yang luas dan aman.
          </p>
        </div>

        <div className="card-hover rounded-2xl border border-[var(--line)] bg-slate-50/70 p-6 hover:bg-white">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200/70 text-slate-700 mb-3 shadow-2xs">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
          </span>
          <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)]">
            Customer Care (WhatsApp)
          </h3>
          <div className="mt-2 space-y-2 text-xs">
            <div>
              <p className="font-bold text-[var(--ink)]">0895-6229-96629 (CS Utama)</p>
              <p className="text-emerald-600 font-medium">Online 09.30 – 19.30 WIB</p>
            </div>
            <div>
              <p className="font-bold text-[var(--ink)]">0812-8021-5558 (CS Malam)</p>
              <p className="text-indigo-600 font-medium">Online s/d 23.00 WIB</p>
            </div>
          </div>
          <div className="mt-4">
            <WhatsAppButton
              message="Halo Admin Grent, saya ingin menghubungi Customer Care Grent."
              className="btn-sheen inline-block rounded-xl bg-[var(--cta)] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[var(--accent)] cursor-pointer"
            >
              Hubungi Sekarang →
            </WhatsAppButton>
          </div>
        </div>
      </div>
    </section>
  );
}
