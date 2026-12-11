"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import AuthSplitLayout from "@/components/AuthSplitLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

const AUTH_INPUT_CLASS =
  "h-10 rounded-lg border border-border/80 bg-card shadow-none hover:border-primary/50 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:ring-destructive/20 transition-all duration-[var(--motion-duration-instant)]";

function RegisterFormContent({ initialEmail }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Reset state sensitif & loading saat route disembunyikan oleh Next.js 16 Activity cache
  useEffect(() => {
    return () => {
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setError("");
      setLoading(false);
    };
  }, []);

  const isPasswordTooShort = password.length > 0 && password.length < 8;
  const isConfirmMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Kata sandi minimal 8 karakter.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          password,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || "Registrasi gagal. Periksa kembali data Anda.");
        setLoading(false);
        return;
      }

      setFullName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
      setError("");
      setLoading(false);
      window.location.assign(data.redirectTo || "/dashboard");
    } catch {
      setError("Tidak dapat terhubung ke server. Silakan coba lagi.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldGroup className="gap-4">
        {error && (
          <Alert variant="destructive" className="border-0 bg-destructive/10">
            <AlertCircle />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Field className="gap-1.5">
          <FieldLabel htmlFor="fullName">Nama Lengkap</FieldLabel>
          <Input
            id="fullName"
            name="fullName"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={100}
            disabled={loading}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Contoh: Budi Santoso"
            className={AUTH_INPUT_CLASS}
          />
        </Field>

        <Field className="gap-1.5">
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nama@email.com"
            className={AUTH_INPUT_CLASS}
          />
        </Field>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Field className="gap-1.5" data-invalid={isPasswordTooShort || undefined}>
            <FieldLabel htmlFor="password">Kata Sandi</FieldLabel>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                disabled={loading}
                aria-invalid={isPasswordTooShort || undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min. 8 karakter"
                className={`${AUTH_INPUT_CLASS} pr-9`}
              />
              <button
                type="button"
                disabled={loading}
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {isPasswordTooShort && (
              <FieldError className="text-xs">Minimal 8 karakter.</FieldError>
            )}
          </Field>

          <Field className="gap-1.5" data-invalid={isConfirmMismatch || undefined}>
            <FieldLabel htmlFor="confirmPassword">Konfirmasi</FieldLabel>
            <div className="relative">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={8}
                maxLength={128}
                disabled={loading}
                aria-invalid={isConfirmMismatch || undefined}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Ulangi sandi"
                className={`${AUTH_INPUT_CLASS} pr-9`}
              />
              <button
                type="button"
                disabled={loading}
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                {showConfirmPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {isConfirmMismatch && (
              <FieldError className="text-xs">Kata sandi tidak cocok.</FieldError>
            )}
          </Field>
        </div>

        <FieldDescription className="rounded-lg bg-muted/60 px-3.5 py-2.5 text-xs leading-relaxed">
          Demi privasi Anda, seluruh kolom informasi QR darurat diatur{" "}
          <strong className="text-foreground">non-aktif secara default</strong>{" "}
          hingga Anda mengaktifkannya di menu QR Saya.
        </FieldDescription>

        <Field className="pt-1">
          <Button
            type="submit"
            disabled={loading}
            className="h-10 w-full font-semibold"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Mendaftarkan...
              </>
            ) : (
              "Daftar Akun"
            )}
          </Button>
          <FieldDescription className="text-center pt-2">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Masuk di sini
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}

function RegisterForm() {
  const searchParams = useSearchParams();
  const emailParam = searchParams.get("email") || "";
  return <RegisterFormContent key={emailParam} initialEmail={emailParam} />;
}

export default function RegisterPage() {
  return (
    <AuthSplitLayout
      title="Daftar Akun MediPass"
      description="Kelola informasi medis pribadi dan kartu QR darurat."
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <div className="grid grid-cols-2 gap-3.5">
              <Skeleton className="h-10 w-full rounded-lg" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
