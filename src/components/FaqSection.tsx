"use client";

import { useState } from "react";
import { useToast } from "@/components/ToastProvider";

const faqs = [
  {
    q: "Apa saja syarat sewa gadget di Grent?",
    a: "Syarat sangat mudah: e-KTP asli penyewa sebagai jaminan identitas selama masa sewa, uang deposit (sesuai tipe gadget), dan penandatanganan surat perjanjian sewa. Bagi perusahaan/instansi, dapat menyertakan PO atau identitas PIC resmi.",
  },
  {
    q: "Berapa tarif sewa per hari, mingguan, dan bulanan?",
    a: "Tarif sewa gadget mulai dari Rp 85.000/hari tergantung model dan spesifikasi perangkat. Untuk sewa Mingguan (7+ hari) Anda otomatis mendapat diskon hemat sekitar 15%, dan sewa Bulanan (30+ hari) mendapat potongan hingga 35%. Semakin lama durasi sewa, semakin hemat biaya hariannya.",
  },
  {
    q: "Apakah ada layanan antar-jemput ke alamat rumah / kantor?",
    a: "Ya! Grent menyediakan opsi pengiriman antar-jemput langsung ke alamat Anda (wilayah Jabodetabek). Anda juga dipersilakan mengambil langsung unit di toko kami tanpa biaya tambahan.",
  },
  {
    q: "Berapa minimal durasi sewa di Grent?",
    a: "Minimal durasi sewa adalah 1 hari (24 jam). Tidak ada batas maksimal sewa — Anda dapat menyewa harian, mingguan, bulanan, bahkan tahunan untuk operasional perusahaan.",
  },
  {
    q: "Apakah bisa sewa banyak unit sekaligus untuk seminar atau pameran?",
    a: "Tentu saja! Grent melayani penyewaan puluhan unit laptop, smartphone, atau tablet untuk seminar, workshop, pameran expo, ujian, dan event instansi. Tersedia diskon khusus untuk pemesanan multi-unit skala besar.",
  },
  {
    q: "Kapan uang deposit dikembalikan?",
    a: "Uang deposit akan ditransfer kembali secara utuh (100%) ke rekening Anda segera setelah serah terima unit selesai dan perangkat diperiksa dalam kondisi baik sesuai perjanjian.",
  },
  {
    q: "Apakah perangkat sudah siap pakai saat diterima?",
    a: "Ya, semua gadget sudah melalui pengecekan QC ketat, baterai terisi penuh, sistem operasi bersih, dan terinstal aplikasi dasar. Anda tinggal login akun pribadi dan langsung siap bekerja.",
  },
];

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { showToast } = useToast();

  function toggle(idx: number) {
    setOpenIndex(openIndex === idx ? null : idx);
  }

  return (
    <section className="my-16 rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-6 sm:p-10 shadow-[0_4px_24px_rgba(15,23,42,0.03)]">
      <div className="mb-10 text-center max-w-xl mx-auto">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent)]">
          FAQ
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          Pertanyaan yang Sering Diajukan
        </h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Punya pertanyaan seputar sewa gadget? Temukan jawaban praktisnya di bawah ini.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-3">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={idx}
              className={`rounded-2xl border transition-all duration-200 ${
                isOpen
                  ? "border-[var(--accent)]/50 bg-slate-50/70 shadow-2xs"
                  : "border-[var(--line)] bg-white hover:border-slate-300"
              }`}
            >
              <button
                type="button"
                onClick={() => toggle(idx)}
                className="flex w-full items-center justify-between text-left gap-4 px-5 py-4 cursor-pointer group"
              >
                <span className="font-[family-name:var(--font-display)] text-sm sm:text-base font-bold text-[var(--ink)] group-hover:text-[var(--accent)] transition">
                  {faq.q}
                </span>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-bold transition-all duration-200 ${
                    isOpen
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white rotate-180"
                      : "border-[var(--line)] bg-white text-[var(--muted)] group-hover:border-[var(--accent)] group-hover:text-[var(--accent)]"
                  }`}
                >
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              <div
                className={`grid transition-all duration-300 ease-out ${
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                }`}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-4 text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
                    {faq.a}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-8 text-center text-sm text-[var(--muted)]">
        Masih punya pertanyaan lain?{" "}
        <button
          type="button"
          onClick={() => showToast("Maaf ya lagi diperbaiki link nya", "info")}
          className="font-bold text-[var(--accent)] hover:underline cursor-pointer"
        >
          Tanya langsung ke CS WhatsApp →
        </button>
      </div>
    </section>
  );
}
