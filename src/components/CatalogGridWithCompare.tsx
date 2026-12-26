"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { PhoneCard, PhoneCardData } from "@/components/PhoneCard";
import { PhoneImage } from "@/components/PhoneImage";
import { useToast } from "@/components/ToastProvider";
import { useEscapeKey } from "@/lib/use-escape-key";
import { formatIDR } from "@/lib/utils";

/**
 * Menampilkan grid katalog beserta bilah dan modal perbandingan hingga 3 unit gadget.
 */
export function CatalogGridWithCompare({ gadgets }: { gadgets: PhoneCardData[] }) {
  const { showToast } = useToast();
  const [compareItems, setCompareItems] = useState<PhoneCardData[]>([]);
  const [showModal, setShowModal] = useState(false);

  useEscapeKey(showModal, () => setShowModal(false));

  function toggleCompare(phone: PhoneCardData) {
    setCompareItems((prev) => {
      const exists = prev.some((item) => item.id === phone.id);
      if (exists) {
        return prev.filter((item) => item.id !== phone.id);
      }
      if (prev.length >= 3) {
        showToast("Maksimal 3 unit untuk perbandingan.", "info");
        return prev;
      }
      return [...prev, phone];
    });
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {gadgets.map((gadget, idx) => (
          <PhoneCard
            key={gadget.id}
            phone={gadget}
            index={idx}
            isCompared={compareItems.some((item) => item.id === gadget.id)}
            onToggleCompare={toggleCompare}
          />
        ))}
      </div>

      {/* Bilah Mengambang Perbandingan Unit */}
      {compareItems.length > 0 &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-2xl rounded-2xl border border-[var(--line)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3 shadow-2xl animate-modal flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-bold text-[var(--ink)] mr-1">
              Bandingkan ({compareItems.length}/3):
            </span>
            {compareItems.map((item) => (
              <span
                key={item.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-[var(--line)] px-2 py-1 font-semibold text-[var(--ink)]"
              >
                <span className="max-w-[110px] truncate">{item.model}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(item)}
                  className="text-[var(--muted)] hover:text-rose-600 font-bold cursor-pointer"
                  aria-label={`Hapus ${item.model}`}
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => setCompareItems([])}
              className="btn-tactile rounded-xl border border-[var(--line)] px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
            >
              Hapus Semua
            </button>
            <button
              type="button"
              disabled={compareItems.length < 2}
              onClick={() => setShowModal(true)}
              className="btn-sheen rounded-xl bg-[var(--cta)] px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
            >
              Bandingkan ({compareItems.length})
            </button>
          </div>
        </div>,
          document.body
        )}

      {/* Modal Perbandingan Side-by-Side */}
      {showModal &&
        compareItems.length >= 2 &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Perbandingan spesifikasi dan tarif gadget"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowModal(false);
            }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
          >
          <div className="animate-modal w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] pb-3.5 mb-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent)]">
                  Perbandingan Spesifikasi &amp; Tarif
                </span>
                <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-[var(--ink)]">
                  Bandingkan {compareItems.length} Unit Pilihan
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup perbandingan"
                onClick={() => setShowModal(false)}
                className="h-8 w-8 rounded-full border border-[var(--line)] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[var(--line)]">
                    <th className="py-2.5 pr-3 font-bold text-[var(--muted)] w-32">Aspek</th>
                    {compareItems.map((item) => (
                      <th key={item.id} className="py-2.5 px-3 min-w-[170px] align-top">
                        <PhoneImage imageUrl={item.imageUrl} alt={item.model} className="h-24 mb-2" />
                        <p className="font-bold text-sm text-[var(--ink)]">{item.model}</p>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]/70">
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--muted)]">Kategori</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 font-semibold text-[var(--ink)]">
                        {item.category || "Gadget"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--muted)]">Spesifikasi</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 text-[var(--ink)]">
                        {item.storage} · {item.color}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--muted)]">Stok Unit</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 font-bold text-emerald-700 dark:text-emerald-400">
                        {item.stock > 0 ? `${item.stock} unit siap` : "Habis"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--muted)]">Tarif Harian</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 font-extrabold text-[var(--ink)]">
                        {formatIDR(item.dailyPrice)} /hari
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--muted)]">Mingguan (-15%)</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 font-bold text-emerald-700 dark:text-emerald-400">
                        {formatIDR(item.weeklyPrice || Math.round(item.dailyPrice * 7 * 0.85))}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-[var(--muted)]">Bulanan (-35%)</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-2.5 px-3 font-bold text-indigo-700 dark:text-indigo-400">
                        {formatIDR(item.monthlyPrice || Math.round(item.dailyPrice * 30 * 0.65))}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-3 font-semibold text-[var(--muted)]">Aksi</td>
                    {compareItems.map((item) => (
                      <td key={item.id} className="py-3 px-3">
                        <Link
                          href={`/rent/${item.id}`}
                          className="btn-sheen inline-block rounded-xl bg-[var(--cta)] px-3.5 py-2 font-bold text-white"
                        >
                          Sewa Unit →
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
