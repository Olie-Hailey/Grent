"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GoogleAccountPicker } from "@/components/GoogleAccountPicker";

function GoogleLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSelectAccount(name: string, email: string, image?: string) {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/customer/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, image }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal login dengan akun Google");
      }

      router.replace(nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan saat login");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#131314] flex flex-col items-center justify-center gap-3 p-4">
      {error && (
        <div
          role="alert"
          className="w-full max-w-[460px] rounded-xl border border-red-400/40 bg-red-950/70 px-4 py-2.5 text-xs font-medium text-red-100"
        >
          {error}
        </div>
      )}
      <GoogleAccountPicker
        isStandalone={true}
        loading={loading}
        onSelectAccount={handleSelectAccount}
        onClose={() => router.push("/login")}
      />
    </div>
  );
}

export default function GoogleLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#131314] flex items-center justify-center text-[#9aa0a6] text-sm">
          Memuat akun Google...
        </div>
      }
    >
      <GoogleLoginContent />
    </Suspense>
  );
}
