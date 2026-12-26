import Link from "next/link";
import { PhoneImage } from "@/components/PhoneImage";
import { formatIDR } from "@/lib/utils";

export type PhoneCardData = {
  id: string;
  model: string;
  category?: string;
  storage: string;
  color: string;
  dailyPrice: number;
  weeklyPrice?: number | null;
  monthlyPrice?: number | null;
  stock: number;
  description: string;
  imageEmoji: string;
  imageUrl?: string | null;
};

export function PhoneCard({
  phone,
  index = 0,
  isCompared = false,
  onToggleCompare,
}: {
  phone: PhoneCardData;
  index?: number;
  isCompared?: boolean;
  onToggleCompare?: (phone: PhoneCardData) => void;
}) {
  const available = phone.stock > 0;

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
      className="card-hover animate-card-stagger group flex flex-col rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]"
    >
      <div className="mb-4 overflow-hidden rounded-xl">
        <PhoneImage
          imageUrl={phone.imageUrl}
          imageEmoji={phone.imageEmoji}
          alt={phone.model}
          className="h-40"
          priority={index < 3}
        />
      </div>

      <div className="mb-2.5 flex items-center justify-between gap-2">
        <span className="inline-block rounded-lg bg-slate-100 border border-slate-200/70 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
          {phone.category || "Gadget"}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            available
              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
              : "bg-rose-50 text-rose-600 border border-rose-200/70"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              available ? "bg-emerald-500" : "bg-rose-500"
            }`}
          />
          {available ? `${phone.stock} unit siap` : "Stok Habis"}
        </span>
      </div>

      <h2 className="mb-1 font-[family-name:var(--font-display)] text-lg sm:text-xl font-bold leading-snug text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
        {phone.model}
      </h2>

      <p className="mb-3 text-xs font-medium text-[var(--muted)]">
        {phone.storage} · {phone.color}
      </p>

      <p className="mb-4 line-clamp-2 flex-1 text-xs sm:text-sm leading-relaxed text-[var(--muted)]">
        {phone.description}
      </p>

      <div className="mb-4 rounded-xl bg-slate-50/90 border border-slate-200/70 p-3 text-xs text-[var(--muted)] space-y-1.5">
        <div className="flex justify-between items-center">
          <span>Tarif Harian:</span>
          <strong className="text-[var(--ink)] font-bold">{formatIDR(phone.dailyPrice)}</strong>
        </div>
        <div className="flex justify-between items-center text-emerald-700 font-medium">
          <span>Paket Mingguan (~15%):</span>
          <strong>{formatIDR(phone.weeklyPrice || Math.round(phone.dailyPrice * 7 * 0.85))} /mgg</strong>
        </div>
      </div>

      <div className="mt-auto pt-1 flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">Mulai dari</p>
          <p className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--ink)]">
            {formatIDR(phone.dailyPrice)}
            <span className="text-xs font-normal text-[var(--muted)]"> /hari</span>
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(phone)}
              className={`btn-tactile rounded-xl px-2.5 py-2.5 text-xs font-bold border transition cursor-pointer ${
                isCompared
                  ? "border-[var(--accent)] bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300"
                  : "border-[var(--line)] bg-white dark:bg-slate-900 text-[var(--muted)] hover:text-[var(--ink)] hover:border-slate-400"
              }`}
              title="Bandingkan unit ini"
            >
              {isCompared ? "✓ Dipilih" : "+ Bandingkan"}
            </button>
          )}
          {available ? (
            <Link
              href={`/rent/${phone.id}`}
              className="btn-sheen inline-flex items-center gap-1.5 rounded-xl bg-[var(--cta)] px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs hover:bg-[var(--accent)]"
            >
              <span>Sewa Unit</span>
              <span className="transition-transform duration-200 group-hover:translate-x-1">→</span>
            </Link>
          ) : (
            <span className="rounded-xl bg-slate-100 border border-slate-200 px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-400 cursor-not-allowed">
              Habis
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
