import Link from "next/link";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import LandingHeroCard from "@/components/LandingHeroCard";
import LandingWorkflowSection from "@/components/LandingWorkflowSection";
import LandingFaqSection from "@/components/LandingFaqSection";

export default function LandingPage() {
  return (
    <div className="mp-landing min-h-screen flex flex-col">
      {/* =========================================================
          SECTION 1: WELCOME SECTION (Full-Width Editorial + Kartu QR)
          ========================================================= */}
      <section
        aria-labelledby="welcome-heading"
        className="mp-surface-muted relative min-h-dvh overflow-hidden pt-6 sm:pt-10 flex flex-col justify-between"
      >
        <div className="w-full px-5 sm:px-10 lg:px-14">
          {/* Baris Atas: Kiri (Judul Singkat) & Kanan (Hanya Navbar Gelap) */}
          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            {/* Kiri Atas: Hanya Judul MediPass */}
            <h1
              id="welcome-heading"
              className="order-2 md:order-1 text-4xl sm:text-5xl lg:text-[length:var(--font-size-xl)] font-bold tracking-tight leading-[1.02]"
            >
              MediPass.
              <span className="block text-[var(--color-accent-medical)]">
                Siap saat darurat.
              </span>
            </h1>

            {/* Kanan Atas: Hanya Navbar */}
            <header className="order-1 md:order-2 md:shrink-0">
              <div className="mp-surface-strong rounded-[var(--radius-sm)] p-2 sm:p-2.5">
                <nav
                  aria-label="Navigasi Utama"
                  className="flex flex-wrap items-center gap-1.5 sm:gap-2"
                >
                  <a
                    href="#alur-kerja"
                    className="mp-focus-ring-light rounded-[var(--radius-xs)] px-3 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white/15 transition-colors duration-[var(--motion-duration-instant)]"
                  >
                    Alur Kerja
                  </a>
                  <a
                    href="#faq"
                    className="mp-focus-ring-light rounded-[var(--radius-xs)] px-3 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white/15 transition-colors duration-[var(--motion-duration-instant)]"
                  >
                    FAQ
                  </a>
                  <Link
                    href="/login"
                    className="mp-focus-ring-light rounded-[var(--radius-xs)] px-3 py-2 text-xs font-bold uppercase tracking-wider hover:bg-white/15 transition-colors duration-[var(--motion-duration-instant)]"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    className="mp-btn-inverted mp-focus-ring-light ml-auto md:ml-1 px-3.5 py-2 text-xs font-bold uppercase tracking-wider"
                  >
                    Daftar Gratis
                  </Link>
                </nav>
              </div>
            </header>
          </div>
        </div>

        {/* Bagian Paling Bawah Section 1: Wordmark di Dasar + Kartu QR di Depan */}
        <div className="relative mt-auto w-full pt-8 sm:pt-12">
          {/* Wordmark Raksasa Menempel di Dasar Section */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden absolute inset-x-0 bottom-0 z-0 text-center"
          >
            <p className="text-[clamp(4.4rem,18.5vw,17rem)] font-extrabold tracking-[-0.055em] leading-[0.78] whitespace-nowrap">
              MediPass
            </p>
          </div>

          {/* Tangan Memegang Kartu QR di Depan Wordmark, Menempel di Dasar */}
          <div className="relative z-10 flex justify-center px-4">
            <LandingHeroCard />
          </div>
        </div>
      </section>

      <main className="flex-1">
        {/* =========================================================
            SECTION 2: ALUR KERJA SISTEM (SVG BERANIMASI)
            ========================================================= */}
        <LandingWorkflowSection />

        {/* =========================================================
            SECTION 3: FAQ (FREQUENTLY ASKED QUESTIONS)
            ========================================================= */}
        <LandingFaqSection />
      </main>

      {/* =========================================================
          FOOTER + DISCLAIMER MEDIS
          ========================================================= */}
      <footer className="mp-surface-strong py-12 sm:py-16">
        <div className="mx-auto container px-4 sm:px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div className="max-w-md">
              <Link
                href="/"
                className="mp-focus-ring-light inline-flex items-center gap-2.5 rounded-[var(--radius-xs)]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent-medical)] text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold tracking-tight">
                  MediPass
                </span>
              </Link>
              <p className="mt-3 text-sm leading-relaxed mp-text-tertiary">
                Sistem informasi medis pribadi dengan akses darurat melalui QR
                Code yang mengutamakan privasi dan kejelasan informasi.
              </p>
            </div>

            <nav
              aria-label="Navigasi Footer"
              className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold"
            >
              <a
                href="#welcome-heading"
                className="mp-focus-ring-light rounded-[var(--radius-xs)] hover:underline"
              >
                Beranda
              </a>
              <a
                href="#alur-kerja"
                className="mp-focus-ring-light rounded-[var(--radius-xs)] hover:underline"
              >
                Alur Kerja
              </a>
              <a
                href="#faq"
                className="mp-focus-ring-light rounded-[var(--radius-xs)] hover:underline"
              >
                FAQ
              </a>
              <Link
                href="/login"
                className="mp-focus-ring-light rounded-[var(--radius-xs)] hover:underline"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="mp-focus-ring-light rounded-[var(--radius-xs)] hover:underline"
              >
                Daftar Gratis
              </Link>
            </nav>
          </div>

          {/* Disclaimer Medis */}
          <div className="rounded-[var(--radius-sm)] border border-white/20 bg-white/5 p-4 sm:p-5 flex items-start gap-3">
            <AlertTriangle
              className="h-5 w-5 shrink-0 mt-0.5 mp-text-tertiary"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm leading-relaxed mp-text-tertiary">
              <strong className="text-white">Disclaimer Medis:</strong> MediPass
              adalah sistem informasi medis pribadi untuk keperluan rujukan
              cepat saat kondisi darurat. Aplikasi ini{" "}
              <strong className="text-white">
                bukan alat diagnosis medis, bukan pengganti konsultasi dokter,
                dan bukan rekam medis resmi rumah sakit atau klinik
              </strong>
              .
            </p>
          </div>

          <div className="border-t border-white/15 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs mp-text-tertiary">
            <p>© 2026 MediPass — Informasi Medis Pribadi &amp; QR Darurat.</p>
            <p>Privasi terjaga: kontrol penuh tampilan publik oleh pemilik akun.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
