import { RentalStepsSlideshow } from "@/components/RentalStepsSlideshow";

export function HowItWorksSection() {
  const requirements = [
    {
      num: "01",
      title: "KTP Asli Penyewa",
      desc: "KTP asli diserahkan sebagai jaminan identitas selama masa sewa berlangsung.",
    },
    {
      num: "02",
      title: "Surat Perjanjian Sewa",
      desc: "Tanda tangan perjanjian sewa resmi dan transparan demi keamanan kedua pihak.",
    },
    {
      num: "03",
      title: "Deposit Jaminan",
      desc: "Uang jaminan ringan yang akan dikembalikan penuh (100%) setelah serah terima selesai.",
    },
    {
      num: "04",
      title: "Siap Pakai & Bergaransi",
      desc: "Semua unit sudah di-QC, baterai terisi, OS bersih, dan siap digunakan tanpa repot setting.",
    },
  ];

  return (
    <section className="space-y-8">
      {/* Cara Sewa (Slideshow Interaktif) */}
      <RentalStepsSlideshow />

      {/* Persyaratan Sewa (S&K) */}
      <div className="rounded-3xl border border-slate-800 bg-[#0f172a] p-6 sm:p-10 text-white shadow-xl">
        <div className="mb-8 text-center max-w-xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
            Transparan &amp; Aman
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-white">
            Persyaratan Sewa (S&amp;K)
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Syarat mudah tanpa prosedur berbelit. Kami mengutamakan kepercayaan dan keamanan bersama.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {requirements.map((req, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm transition-all duration-300 hover:border-emerald-400/40 hover:bg-white/[0.07]"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 font-bold text-sm mb-3.5 border border-emerald-500/20">
                {req.num}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-white">
                {req.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                {req.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
