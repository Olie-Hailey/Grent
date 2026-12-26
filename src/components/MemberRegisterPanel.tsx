"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";
import {
  MEMBERSHIP_PLANS,
  type MembershipPlanId,
} from "@/lib/membership";
import { formatIDR } from "@/lib/utils";

type Props = {
  safeNext: string;
  onSwitchToSignIn: () => void;
};

export function MemberRegisterPanel({ safeNext, onSwitchToSignIn }: Props) {
  const router = useRouter();
  const { showToast } = useToast();

  const [selectedPlanId, setSelectedPlanId] = useState<MembershipPlanId>("REGULAR");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedPlan =
    MEMBERSHIP_PLANS.find((plan) => plan.id === selectedPlanId) ??
    MEMBERSHIP_PLANS[0];

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone.trim();

    if (!cleanName || !cleanEmail || !cleanPhone || !password || !confirmPassword) {
      setError("Semua kolom pendaftaran member wajib diisi.");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/member/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          password,
          confirmPassword,
          planId: selectedPlan.id,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat akun member.");
      }

      showToast(
        `Akun ${selectedPlan.name} berhasil dibuat! Selamat datang, ${cleanName}.`,
        "success"
      );
      router.replace(safeNext);
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal membuat akun member."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="text-center sm:text-left">
        <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent)]">
          Langganan Grent
        </p>
        <h2 className="font-[family-name:var(--font-display)] text-lg sm:text-xl font-extrabold text-[var(--ink)]">
          Pilih Paket Member Langganan Grent
        </h2>
        <p className="mt-1 text-xs text-[var(--muted)]">
          Nikmati potongan tarif ekstra, gratis antar-jemput, dan kemudahan deposit setiap kali sewa.
        </p>
      </div>

      {/* Pilihan Paket Harga */}
      <div className="grid gap-3 sm:grid-cols-2">
        {MEMBERSHIP_PLANS.map((plan) => {
          const isSelected = plan.id === selectedPlanId;
          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => setSelectedPlanId(plan.id)}
              aria-pressed={isSelected}
              className={`flex flex-col rounded-2xl border p-4 text-left transition cursor-pointer ${
                isSelected
                  ? "border-[var(--accent)] ring-2 ring-[var(--accent)]/25 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-sm"
                  : "border-[var(--line)] bg-white dark:bg-slate-900/60 hover:border-slate-300 dark:hover:border-slate-700"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                    plan.popular
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-100 dark:bg-slate-800 text-[var(--ink)] border-[var(--line)]"
                  }`}
                >
                  {plan.badge}
                </span>
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-[var(--accent)] bg-[var(--accent)]"
                      : "border-slate-300 dark:border-slate-600"
                  }`}
                >
                  {isSelected && (
                    <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  )}
                </span>
              </div>

              <h3 className="font-[family-name:var(--font-display)] text-sm font-extrabold text-[var(--ink)]">
                {plan.name}
              </h3>

              <p className="mt-1 font-[family-name:var(--font-display)] text-lg font-black text-[var(--ink)]">
                {plan.monthlyPrice === 0 ? (
                  "Gratis"
                ) : (
                  <>
                    {formatIDR(plan.monthlyPrice)}
                    <span className="text-[11px] font-medium text-[var(--muted)]">
                      {" "}
                      /bulan
                    </span>
                  </>
                )}
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted)]">
                {plan.tagline}
              </p>

              <ul className="mt-3 pt-3 border-t border-[var(--line)]/70 space-y-1.5 text-[11px] text-[var(--ink)]">
                {plan.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-1.5">
                    <svg
                      className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="leading-snug">{benefit}</span>
                  </li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      {/* Form Pendaftaran Akun Member */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[var(--line)] bg-slate-50/70 dark:bg-slate-900/50 p-4 sm:p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
            Data Akun Member Baru
          </h3>
          <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
            {selectedPlan.name} ·{" "}
            {selectedPlan.monthlyPrice === 0
              ? "Gratis"
              : `${formatIDR(selectedPlan.monthlyPrice)}/bln`}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="member-name"
              className="mb-1 block text-xs font-bold text-[var(--ink)]"
            >
              Nama Lengkap <span className="text-red-600">*</span>
            </label>
            <input
              id="member-name"
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="w-full rounded-xl border border-[var(--line)] bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>

          <div>
            <label
              htmlFor="member-phone"
              className="mb-1 block text-xs font-bold text-[var(--ink)]"
            >
              Nomor HP / WhatsApp <span className="text-red-600">*</span>
            </label>
            <input
              id="member-phone"
              type="tel"
              required
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Contoh: 081234567890"
              className="w-full rounded-xl border border-[var(--line)] bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="member-email"
            className="mb-1 block text-xs font-bold text-[var(--ink)]"
          >
            Email Member <span className="text-red-600">*</span>
          </label>
          <input
            id="member-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-[var(--line)] bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="member-password"
              className="mb-1 block text-xs font-bold text-[var(--ink)]"
            >
              Password <span className="text-red-600">*</span>
            </label>
            <div className="relative">
              <input
                id="member-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-[var(--line)] bg-white dark:bg-slate-950 px-3.5 py-2.5 pr-14 text-base sm:text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
              >
                {showPassword ? "Tutup" : "Lihat"}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="member-confirm-password"
              className="mb-1 block text-xs font-bold text-[var(--ink)]"
            >
              Konfirmasi Password <span className="text-red-600">*</span>
            </label>
            <input
              id="member-confirm-password"
              type={showPassword ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password"
              className="w-full rounded-xl border border-[var(--line)] bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base sm:text-sm text-[var(--ink)] outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-sheen w-full rounded-xl bg-[var(--cta)] py-3 text-sm font-bold text-white shadow-sm hover:bg-[var(--accent)] disabled:opacity-50 cursor-pointer"
        >
          {submitting
            ? "Membuat Akun Member..."
            : selectedPlan.monthlyPrice === 0
            ? "Buat Akun Gratis"
            : `Buat Akun Member — ${formatIDR(selectedPlan.monthlyPrice)}/bln`}
        </button>

        <p className="text-center text-xs text-[var(--muted)]">
          Sudah punya akun Member atau Staff?{" "}
          <button
            type="button"
            onClick={onSwitchToSignIn}
            className="font-bold text-[var(--accent)] hover:underline cursor-pointer"
          >
            Masuk (Sign In) →
          </button>
        </p>
      </form>
    </div>
  );
}
