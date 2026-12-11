import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import cardShowcaseImage from "../../public/images/card.png";

export default function AuthSplitLayout({ title, description, children }) {
  return (
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-2">
      {/* Kolom Kiri (Desktop): Logo + Gambar Asli Kartu QR MediPass */}
      <div className="hidden lg:flex lg:h-dvh lg:sticky lg:top-0 flex-col justify-between bg-[var(--color-surface-raised)] pt-8 px-10 pb-0 overflow-hidden">
        <div className="flex items-center justify-between gap-4 shrink-0">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight text-foreground">
              MediPass.
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors duration-[var(--motion-duration-instant)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Kembali ke Beranda
          </Link>
        </div>

        <div className="mt-auto flex-1 min-h-0 flex items-end justify-center pt-4">
          <Image
            src={cardShowcaseImage}
            alt="Tangan memegang Kartu Darurat QR MediPass"
            priority
            className="h-auto w-auto max-h-[84dvh] max-w-[min(92%,680px)] object-contain object-bottom select-none"
          />
        </div>
      </div>

      {/* Kolom Kanan: Form Simpel & Modern */}
      <div className="bg-card px-6 py-8 sm:p-12 flex flex-col justify-between">
        {/* Header Ringkas Mobile */}
        <div className="flex lg:hidden items-center justify-between gap-4 mb-8">
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-bold tracking-tight text-foreground">
              MediPass.
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors duration-[var(--motion-duration-instant)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Beranda
          </Link>
        </div>

        <div className="my-auto mx-auto w-full max-w-sm space-y-6">
          <header className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-sm text-muted-foreground">{description}</p>
          </header>

          {children}
        </div>

        <p className="text-center text-xs text-muted-foreground pt-8">
          MediPass — Informasi Medis Pribadi &amp; QR Darurat
        </p>
      </div>
    </div>
  );
}
