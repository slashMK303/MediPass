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
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

const AUTH_INPUT_CLASS =
  "h-10 rounded-lg border border-border/80 bg-card shadow-none hover:border-primary/50 focus-visible:border-primary focus-visible:ring-[3px] focus-visible:ring-primary/20 aria-invalid:border-destructive aria-invalid:ring-destructive/20 transition-all duration-[var(--motion-duration-instant)]";

function resolveSafeRedirect(nextParam, role, defaultRedirect) {
  if (
    typeof nextParam !== "string" ||
    !nextParam.startsWith("/") ||
    nextParam.startsWith("//")
  ) {
    return defaultRedirect;
  }

  if (
    role === "ADMIN" &&
    (nextParam === "/admin" ||
      nextParam.startsWith("/admin/") ||
      nextParam === "/dashboard" ||
      nextParam.startsWith("/dashboard/"))
  ) {
    return nextParam;
  }

  if (
    role === "USER" &&
    (nextParam === "/dashboard" || nextParam.startsWith("/dashboard/"))
  ) {
    return nextParam;
  }

  return defaultRedirect;
}

function LoginForm() {
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Reset state sensitif & loading saat route disembunyikan oleh Next.js 16 Activity cache
  useEffect(() => {
    return () => {
      setPassword("");
      setShowPassword(false);
      setError("");
      setLoading(false);
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(
          data.error ||
            "Gagal masuk. Periksa kembali email dan kata sandi Anda."
        );
        setLoading(false);
        return;
      }

      const defaultRedirect =
        data.redirectTo ||
        (data.user?.role === "ADMIN" ? "/admin" : "/dashboard");
      const target = resolveSafeRedirect(
        nextParam,
        data.user?.role,
        defaultRedirect
      );

      // Reset form & gunakan full navigation agar memori Activity dari sesi sebelumnya bersih
      setEmail("");
      setPassword("");
      setShowPassword(false);
      setError("");
      setLoading(false);
      window.location.assign(target);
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

        <Field className="gap-1.5">
          <FieldLabel htmlFor="password">Kata Sandi</FieldLabel>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              disabled={loading}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className={`${AUTH_INPUT_CLASS} pr-10`}
            />
            <button
              type="button"
              disabled={loading}
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </Field>

        <Field className="pt-1">
          <Button
            type="submit"
            disabled={loading}
            className="h-10 w-full font-semibold"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Memproses...
              </>
            ) : (
              "Masuk"
            )}
          </Button>
          <FieldDescription className="text-center pt-2">
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
            >
              Daftar sekarang
            </Link>
          </FieldDescription>
        </Field>
      </FieldGroup>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthSplitLayout
      title="Masuk ke MediPass"
      description="Akses akun pengguna atau administrator Anda."
    >
      <Suspense
        fallback={
          <div className="space-y-4">
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthSplitLayout>
  );
}
