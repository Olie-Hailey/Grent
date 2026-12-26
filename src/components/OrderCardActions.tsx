"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";
import { useEscapeKey } from "@/lib/use-escape-key";

type Props = {
  rentalId: string;
  rentalModel: string;
  status: string;
  invoiceUrl: string;
};

export function OrderCardActions({
  rentalId,
  rentalModel,
  status,
  invoiceUrl,
}: Props) {
  const router = useRouter();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEscapeKey(showCancelModal && !cancelling, () => setShowCancelModal(false));

  async function handleCopyId() {
    try {
      await navigator.clipboard.writeText(rentalId);
      setCopied(true);
      showToast("ID Booking berhasil disalin ke clipboard", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Gagal menyalin ID booking", "error");
    }
  }

  async function handleConfirmCancel() {
    setCancelling(true);
    try {
      const res = await fetch(`/api/rentals/${rentalId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel_booking" }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membatalkan pesanan");
      }

      try {
        const saved = localStorage.getItem("grent_active_rental");
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.id === rentalId) {
            localStorage.removeItem("grent_active_rental");
            window.dispatchEvent(new Event("grent_rental_updated"));
          }
        }
      } catch {
        // abaikan error localStorage
      }

      showToast(`Pesanan ${rentalModel} berhasil dibatalkan`, "success");
      setShowCancelModal(false);
      router.refresh();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Terjadi kesalahan saat membatalkan", "error");
    } finally {
      setCancelling(false);
    }
  }

  const isPending = status === "PENDING";

  return (
    <>
      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        {/* Tombol Salin ID Booking */}
        <button
          type="button"
          onClick={handleCopyId}
          title="Salin ID Booking"
          className="btn-tactile inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-[var(--muted)] hover:text-[var(--ink)] hover:border-gray-400 cursor-pointer"
        >
          {copied ? (
            <>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">✓</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-bold">Tersalin</span>
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              <span>Salin ID</span>
            </>
          )}
        </button>

        {/* Tombol Batalkan Pesanan (Khusus PENDING) */}
        {isPending && (
          <button
            type="button"
            onClick={() => setShowCancelModal(true)}
            className="btn-tactile inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/40 px-3 py-1.5 text-xs font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 cursor-pointer"
          >
            <span>Batalkan</span>
          </button>
        )}

        {/* Tombol Lihat Lembar Invoice */}
        <Link
          href={invoiceUrl}
          className="btn-sheen inline-flex items-center gap-1.5 rounded-xl bg-[var(--cta)] px-3.5 py-1.5 text-xs font-bold text-white shadow-2xs hover:bg-[var(--accent)]"
        >
          <span>Buka Invoice</span>
          <span>↗</span>
        </Link>
      </div>

      {/* Modal Konfirmasi Batal Pesanan */}
      {showCancelModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Konfirmasi pembatalan pesanan"
            onClick={(e) => {
              if (e.target === e.currentTarget && !cancelling) {
                setShowCancelModal(false);
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          >
          <div className="animate-modal w-full max-w-md rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5 sm:p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 font-bold">
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
              </div>
              <div>
                <h3 className="font-[family-name:var(--font-display)] text-base font-extrabold text-[var(--ink)]">
                  Batalkan Pesanan Ini?
                </h3>
                <p className="text-xs text-[var(--muted)]">Unit: {rentalModel}</p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--muted)]">
              Pesanan ini masih menunggu pembayaran/konfirmasi. Jika dibatalkan, status akan berubah menjadi{" "}
              <strong className="text-rose-600 dark:text-rose-400">Dibatalkan</strong> dan stok unit otomatis dikembalikan ke etalase rental.
            </p>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={cancelling}
                onClick={() => setShowCancelModal(false)}
                className="btn-tactile rounded-xl border border-[var(--line)] bg-white dark:bg-slate-800 px-4 py-2 text-xs font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={cancelling}
                onClick={handleConfirmCancel}
                className="btn-sheen rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-2 text-xs font-bold text-white shadow-sm disabled:opacity-50 cursor-pointer"
              >
                {cancelling ? "Membatalkan..." : "Ya, Batalkan Pesanan"}
              </button>
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
