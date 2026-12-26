import { Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { getSession, isGoogleOAuthConfigured } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Login — Grent",
  description: "Masuk ke akun Grent untuk sewa gadget atau kelola sistem.",
};

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect("/admin");
  }

  const googleOAuthConfigured = isGoogleOAuthConfigured();

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 sm:py-12 animate-fade-up">
      <Suspense fallback={<p className="text-center text-[var(--muted)]">Memuat form login...</p>}>
        <LoginForm googleOAuthConfigured={googleOAuthConfigured} />
      </Suspense>
    </div>
  );
}
