"use client";

import { FormEvent, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleAccountPicker } from "@/components/GoogleAccountPicker";
import { MemberRegisterPanel } from "@/components/MemberRegisterPanel";
import { useEscapeKey } from "@/lib/use-escape-key";

type LoginFormProps = {
  googleOAuthConfigured?: boolean;
};

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  GoogleAccessDenied: "Login Google dibatalkan. Silakan coba lagi.",
  InvalidOAuthState:
    "Sesi login Google kedaluwarsa atau tidak valid. Silakan coba lagi.",
  GoogleNotConfigured: "Login Google asli belum dikonfigurasi di server.",
  AdminUseStaffLogin:
    "Email staff admin silakan masuk melalui form Email & Password di bawah.",
  GoogleAuthFailed: "Gagal masuk dengan akun Google. Silakan coba lagi.",
  GoogleCallbackError: "Gagal masuk dengan akun Google. Silakan coba lagi.",
  DemoDisabled: "Mode akun demo sedang dinonaktifkan.",
};

export function LoginForm({
  googleOAuthConfigured = false,
}: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";
  const oauthErrorCode = searchParams.get("error");
  const initialMode =
    searchParams.get("mode") === "register" ? "register" : "signin";

  const [mode, setMode] = useState<"signin" | "register">(initialMode);

  // Unified email + password form (Staff Admin & Member Langganan)
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Google OAuth state
  const [googleLoading, setGoogleLoading] = useState(false);
  const [customerError, setCustomerError] = useState<string | null>(null);
  const [showSimulatedModal, setShowSimulatedModal] = useState(false);

  useEscapeKey(showSimulatedModal && !googleLoading, () =>
    setShowSimulatedModal(false)
  );

  const activeError =
    emailError ||
    customerError ||
    (oauthErrorCode
      ? OAUTH_ERROR_MESSAGES[oauthErrorCode] ??
        "Gagal masuk dengan akun Google. Silakan coba lagi."
      : null);

  const safeCustomerNext =
    nextPath.startsWith("/") && nextPath !== "/admin" ? nextPath : "/";
  const googleAuthHref = `/api/auth/google?next=${encodeURIComponent(safeCustomerNext)}`;

  async function handleEmailPasswordSubmit(event: FormEvent) {
    event.preventDefault();
    setCustomerError(null);
    setEmailError(null);

    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !passwordInput.trim()) {
      setEmailError("Email dan password wajib diisi keduanya.");
      return;
    }

    setEmailLoading(true);
    try {
      const res = await fetch("/api/auth/email-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          password: passwordInput,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Email atau password salah.");
      }

      if (data.role === "admin") {
        router.replace(nextPath.startsWith("/admin") ? nextPath : "/admin");
      } else {
        router.replace(safeCustomerNext);
      }
      router.refresh();
    } catch (err) {
      setEmailError(
        err instanceof Error ? err.message : "Gagal masuk. Silakan coba lagi."
      );
    } finally {
      setEmailLoading(false);
    }
  }

  async function handleCustomerGoogleLogin(
    name: string,
    email: string,
    image?: string
  ) {
    setCustomerError(null);
    setEmailError(null);
    setGoogleLoading(true);
    try {
      const res = await fetch("/api/auth/customer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          image:
            image ||
            `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}&backgroundColor=0f9f8a`,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses sesi login");
      }

      setShowSimulatedModal(false);
      router.replace(safeCustomerNext);
      router.refresh();
    } catch (err) {
      setCustomerError(
        err instanceof Error ? err.message : "Terjadi kesalahan saat login"
      );
    } finally {
      setGoogleLoading(false);
    }
  }

  const googleButtonContent = (
    <>
      <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24">
        <path
          fill="#4285F4"
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        />
        <path
          fill="#34A853"
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        />
        <path
          fill="#FBBC05"
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        />
        <path
          fill="#EA4335"
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        />
      </svg>
      <span>{googleLoading ? "Menghubungkan..." : "Lanjutkan dengan Google"}</span>
    </>
  );

  const grentBenefits = [
    {
      title: "Unit Terawat & QC Ketat",
      desc: "Perangkat bersih, baterai sehat, dan siap pakai langsung.",
    },
    {
      title: "Durasi Fleksibel",
      desc: "Pilihan sewa harian, mingguan hemat ~15%, atau bulanan hemat ~35%.",
    },
    {
      title: "Proses Cepat 10 Menit",
      desc: "Serah terima unit cepat tanpa alur verifikasi yang berbelit.",
    },
    {
      title: "Deposit Kembali Utuh 100%",
      desc: "Dana jaminan langsung dicairkan utuh setelah unit dikembalikan.",
    },
  ];

  return (
    <div
      className={`mx-auto w-full transition-all duration-200 ${
        mode === "register" ? "max-w-3xl" : "max-w-md"
      }`}
    >
      {/* Brand Logo & Clean Title */}
      <div className="text-center mb-5 sm:mb-6">
        <div className="inline-flex h-14 w-14 overflow-hidden rounded-2xl bg-white p-2 shadow-sm border border-[var(--line)] mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="Grent Logo"
            width={56}
            height={56}
            className="h-full w-full object-contain"
          />
        </div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl sm:text-3xl font-extrabold text-[var(--ink)]">
          {mode === "register" ? "Daftar Member Grent" : "Login ke Grent"}
        </h1>
        <p className="mt-1 text-xs text-[var(--muted)]">
          {mode === "register"
            ? "Pilih paket langganan & buat akun member untuk potongan sewa ekstra."
            : "Masuk dengan Google, atau login email untuk Staff Admin & Member Langganan."}
        </p>
      </div>

      <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-4 sm:p-6 shadow-sm space-y-5">
        {/* Switcher Masuk / Daftar Member */}
        <div
          role="tablist"
          aria-label="Mode akun Grent"
          className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-900 p-1 border border-[var(--line)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            onClick={() => {
              setMode("signin");
              setEmailError(null);
              setCustomerError(null);
            }}
            className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              mode === "signin"
                ? "bg-white dark:bg-slate-800 text-[var(--ink)] shadow-xs border border-[var(--line)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Masuk (Sign In)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => {
              setMode("register");
              setEmailError(null);
              setCustomerError(null);
            }}
            className={`rounded-lg py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              mode === "register"
                ? "bg-white dark:bg-slate-800 text-[var(--ink)] shadow-xs border border-[var(--line)]"
                : "text-[var(--muted)] hover:text-[var(--ink)]"
            }`}
          >
            Daftar Member
          </button>
        </div>

        {mode === "register" ? (
          <MemberRegisterPanel
            safeNext={safeCustomerNext}
            onSwitchToSignIn={() => setMode("signin")}
          />
        ) : (
          <div className="space-y-5">
            {activeError && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700"
              >
                {activeError}
              </div>
            )}

            {/* OAuth Pelanggan Umum */}
            <div className="space-y-3">
              {googleOAuthConfigured ? (
                <a
                  href={googleAuthHref}
                  onClick={() => {
                    setCustomerError(null);
                    setEmailError(null);
                    setGoogleLoading(true);
                  }}
                  aria-disabled={googleLoading}
                  className={`w-full flex items-center justify-center gap-3 rounded-xl bg-[#252528] hover:bg-[#323338] active:scale-[0.99] py-3 px-4 text-sm font-semibold text-white shadow-sm border border-white/5 transition ${
                    googleLoading ? "pointer-events-none opacity-75" : ""
                  }`}
                >
                  {googleButtonContent}
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setCustomerError(null);
                    setEmailError(null);
                    setShowSimulatedModal(true);
                  }}
                  disabled={googleLoading}
                  className="w-full flex items-center justify-center gap-3 rounded-xl bg-[#252528] hover:bg-[#323338] active:scale-[0.99] py-3 px-4 text-sm font-semibold text-white shadow-sm border border-white/5 transition cursor-pointer"
                >
                  {googleButtonContent}
                </button>
              )}

              <button
                type="button"
                disabled
                aria-disabled="true"
                title="Login dengan Apple sedang disiapkan"
                className="w-full flex items-center justify-between gap-2 rounded-xl bg-[#252528]/65 py-3 px-3 sm:px-4 text-xs sm:text-sm font-semibold text-white/75 border border-white/5 cursor-not-allowed"
              >
                <span className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <svg
                    className="h-4 w-4 sm:h-5 sm:w-5 shrink-0 fill-current text-white/75"
                    viewBox="0 0 170 170"
                  >
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.7-3.04-7.69-7.85-11.96-14.42-7.53-11.66-13.06-25.04-16.59-40.14-3.53-15.1-5.3-28.77-5.3-41.01 0-14.15 3.73-25.75 11.2-34.81 7.47-9.06 16.71-13.68 27.72-13.88 4.35 0 9.24 1.13 14.67 3.39 5.43 2.26 9.4 3.44 11.92 3.53 2.12-.1 6.22-1.33 12.3-3.68 6.08-2.36 10.99-3.4 14.73-3.13 11.45.65 20.82 4.96 28.1 12.92-9.98 6.09-14.86 14.54-14.64 25.35.22 8.37 3.45 15.42 9.7 21.16 6.25 5.74 13.78 9.07 22.58 10-1.63 5.01-3.69 10.15-6.18 15.42zm-35.34-106.6c.11-6.85 2.58-13.3 7.42-19.35 4.84-6.05 10.9-10.14 18.17-12.28-.11 6.85-2.69 13.19-7.74 19.03-5.05 5.84-11.02 9.87-17.85 12.6z" />
                  </svg>
                  <span className="truncate">Masuk dengan Apple</span>
                </span>
                <span className="shrink-0 rounded-md bg-white/15 px-1.5 py-0.5 text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-white/85">
                  Segera Hadir
                </span>
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[var(--line)]" />
              <span className="flex-shrink mx-3 text-[10px] font-bold text-[var(--muted)] tracking-wider text-center uppercase">
                Atau — Staff Admin &amp; Member
              </span>
              <div className="flex-grow border-t border-[var(--line)]" />
            </div>

            {/* Unified Email + Password Form */}
            <form onSubmit={handleEmailPasswordSubmit} className="space-y-3">
              <p className="text-[11px] leading-relaxed text-[var(--muted)]">
                Khusus login <strong>Staff Admin</strong> dan{" "}
                <strong>Member Langganan Grent</strong>. Email dan password wajib
                diisi keduanya.
              </p>

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1 block text-xs font-bold text-[var(--ink)]"
                >
                  Email Member / Staff Admin <span className="text-red-600">*</span>
                </label>
                <input
                  id="login-email"
                  type="text"
                  required
                  autoComplete="username"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="contoh@email.com"
                  className="w-full rounded-xl border border-[var(--line)] bg-white dark:bg-slate-950 text-[var(--ink)] placeholder:text-[var(--muted)] px-3.5 py-2.5 text-base sm:text-sm outline-none focus:border-[var(--accent)] font-medium transition"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1 block text-xs font-bold text-[var(--ink)]"
                >
                  Password <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Masukkan password Anda"
                    className="w-full rounded-xl border border-[var(--line)] bg-white dark:bg-slate-950 text-[var(--ink)] placeholder:text-[var(--muted)] px-3.5 py-2.5 pr-14 text-base sm:text-sm outline-none focus:border-[var(--accent)] font-medium transition"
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

              <button
                type="submit"
                disabled={emailLoading || googleLoading}
                className="btn-sheen w-full rounded-xl bg-[var(--cta)] text-white py-3 text-sm font-bold shadow hover:bg-[var(--accent)] active:scale-[0.99] transition disabled:opacity-50 cursor-pointer"
              >
                {emailLoading ? "Memverifikasi..." : "Masuk dengan Email & Password"}
              </button>
            </form>

            {/* CTA Daftar Member */}
            <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-900/70 bg-emerald-50/70 dark:bg-emerald-950/35 p-3.5 flex flex-col gap-2.5">
              <div>
                <p className="text-xs font-bold text-[var(--ink)]">
                  Belum jadi Member Langganan Grent?
                </p>
                <p className="text-[11px] text-[var(--muted)] mt-0.5 leading-relaxed">
                  Diskon sewa s/d 20% &amp; gratis antar-jemput mulai Rp 49.000/bulan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setEmailError(null);
                  setCustomerError(null);
                }}
                className="w-full rounded-xl border border-emerald-600 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition cursor-pointer"
              >
                Lihat Harga &amp; Daftar Member →
              </button>
            </div>

            {/* Benefit-Benefit Sewa di Grent */}
            <div className="rounded-xl bg-[#f8fafc] border border-[var(--line)]/80 p-4">
              <p className="text-xs font-bold text-[var(--ink)] mb-2.5">
                Keuntungan Sewa di Grent
              </p>
              <div className="grid gap-2 text-xs">
                {grentBenefits.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-600 font-bold mt-0.5">•</span>
                    <div>
                      <span className="font-semibold text-[var(--ink)]">
                        {item.title}:{" "}
                      </span>
                      <span className="text-[var(--muted)] text-[11px]">
                        {item.desc}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal Akun Google (fallback saat OAuth asli belum dikonfigurasi) */}
      {showSimulatedModal &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pilih akun Google"
            onClick={(e) => {
              if (e.target === e.currentTarget && !googleLoading) {
                setShowSimulatedModal(false);
              }
            }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm animate-in fade-in"
          >
            <GoogleAccountPicker
              loading={googleLoading}
              onClose={() => setShowSimulatedModal(false)}
              onSelectAccount={(name, email, image) =>
                handleCustomerGoogleLogin(name, email, image)
              }
            />
          </div>,
          document.body
        )}
    </div>
  );
}
