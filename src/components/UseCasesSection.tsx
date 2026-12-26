
import { WhatsAppButton } from "@/components/WhatsAppButton";

const useCases = [
  {
    category: "Seminar",
    title: "Seminar & Presentasi",
    desc: "Butuh unit laptop atau iPad untuk pemateri dan registrasi peserta seminar.",
  },
  {
    category: "Bisnis",
    title: "Kebutuhan Kantor",
    desc: "Laptop cadangan untuk karyawan magang, proyek freelance, atau audit kantor.",
  },
  {
    category: "Event",
    title: "Pameran & Event Expo",
    desc: "Sewa gadget untuk booth pameran, display interaktif, dan demo produk.",
  },
  {
    category: "Akademik",
    title: "Kuliah & Ujian",
    desc: "Sewa harian atau mingguan untuk sidang skripsi, ujian online, dan tugas kuliah.",
  },
  {
    category: "Darurat",
    title: "Gadget Darurat",
    desc: "Solusi cepat saat perangkat utama rusak atau sedang masuk tempat servis.",
  },
  {
    category: "Kreatif",
    title: "Liburan & Foto Konten",
    desc: "Sewa iPhone 16 Pro / S24 Ultra untuk hasil foto dan video konser/liburan terbaik.",
  },
  {
    category: "Performa",
    title: "Gaming & Kompetisi",
    desc: "Laptop gaming spek tinggi (ROG/RTX) siap pakai untuk turnamen atau rendering.",
  },
  {
    category: "WFH",
    title: "Work From Home (WFH)",
    desc: "Paket bulanan super hemat untuk kerja remote tanpa perlu keluar modal beli baru.",
  },
];

export function UseCasesSection() {
  return (
    <section className="my-16 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
          Solusi Fleksibel
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          Butuh Gadget untuk Kebutuhan Apa?
        </h2>
        <p className="mt-2 text-sm sm:text-base text-[var(--muted)]">
          Grent siap melayani kebutuhan sewa personal, mahasiswa, profesional, hingga instansi &amp; perusahaan.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {useCases.map((item, idx) => (
          <div
            key={idx}
            className="card-hover flex flex-col rounded-2xl border border-[var(--line)] bg-slate-50/70 p-5 hover:bg-white"
          >
            <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800 px-2.5 py-1 rounded-lg mb-3 w-fit">
              {item.category}
            </span>
            <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[var(--ink)]">
              {item.title}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted)]">
              {item.desc}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6 text-sm">
        <p className="text-[var(--muted)]">
          Butuh sewa banyak unit untuk korporat atau event skala besar?
        </p>
        <WhatsAppButton
          message="Halo Admin Grent, saya ingin minta penawaran khusus sewa corporate / event banyak unit."
          className="font-bold text-[var(--accent)] hover:underline inline-flex items-center gap-1 cursor-pointer"
        >
          Minta Penawaran Khusus Corporate →
        </WhatsAppButton>
      </div>
    </section>
  );
}
