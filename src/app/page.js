import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import LandingHeroCard from "@/components/LandingHeroCard";
import LandingWorkflowSection from "@/components/LandingWorkflowSection";
import LandingFaqSection from "@/components/LandingFaqSection";
import LandingFooterQuickRegister from "@/components/LandingFooterQuickRegister";

const FOOTER_LINK_GROUPS = [
  {
    title: "Menu MediPass",
    items: [
      { label: "Ringkasan Medis", href: "/dashboard" },
      { label: "Profil Pribadi", href: "/dashboard/profil" },
      { label: "Catatan Alergi & Obat", href: "/dashboard/medis" },
      { label: "Kontak Darurat", href: "/dashboard/medis#kontak-darurat" },
      { label: "QR Saya & Cetak Kartu", href: "/dashboard/qr" },
    ],
  },
  {
    title: "Navigasi",
    items: [
      { label: "Beranda", href: "#welcome-heading" },
      { label: "Alur Kerja", href: "#alur-kerja" },
      { label: "FAQ", href: "#faq" },
      { label: "Masuk Akun", href: "/login" },
      { label: "Daftar Gratis", href: "/register" },
    ],
  },
];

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
          FOOTER + NAVIGASI & DISCLAIMER MEDIS
          ========================================================= */}
      <footer className="mp-surface-raised pt-12 pb-10 sm:pt-14 sm:pb-12">
        <div className="mx-auto container px-4 sm:px-6">
          <div className="pb-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Kiri: Brand, Deskripsi & Input Daftar Cepat */}
            <div className="lg:col-span-5 space-y-5">
              <Link
                href="/"
                className="mp-focus-ring inline-flex items-center gap-2.5 rounded-[var(--radius-xs)]"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent-medical)] text-white">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-lg font-bold tracking-tight">
                  MediPass
                </span>
              </Link>

              <p className="max-w-sm text-sm leading-relaxed text-[var(--color-text-primary)]/75">
                Sistem informasi medis pribadi—alergi, kondisi, obat rutin, dan
                kontak darurat—dalam satu kartu QR yang siap dipindai tanpa
                login.
              </p>

              <LandingFooterQuickRegister />
            </div>

            {/* Kanan: 2 Kolom Menu MediPass & Navigasi */}
            <div className="lg:col-span-7 lg:flex lg:justify-end">
              <nav
                aria-label="Navigasi Footer"
                className="grid grid-cols-2 gap-10 sm:gap-16"
              >
                {FOOTER_LINK_GROUPS.map((group) => (
                  <div key={group.title} className="space-y-3">
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)]">
                      {group.title}
                    </h3>
                    <ul className="space-y-2.5 text-sm text-[var(--color-text-primary)]/70">
                      {group.items.map((item) => (
                        <li key={item.href + item.label}>
                          {item.href.startsWith("#") ? (
                            <a
                              href={item.href}
                              className="mp-focus-ring rounded-[var(--radius-xs)] hover:text-[var(--color-text-primary)] transition-colors duration-[var(--motion-duration-instant)]"
                            >
                              {item.label}
                            </a>
                          ) : (
                            <Link
                              href={item.href}
                              className="mp-focus-ring rounded-[var(--radius-xs)] hover:text-[var(--color-text-primary)] transition-colors duration-[var(--motion-duration-instant)]"
                            >
                              {item.label}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
            </div>
          </div>

          {/* Bar Bawah: Hak Cipta, Disclaimer Medis & Tautan Privasi */}
          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[var(--color-text-primary)]/65">
            <p>
              © 2026 MediPass. Bukan alat diagnosis medis atau rekam medis resmi
              rumah sakit.
            </p>
            <div className="flex items-center gap-3 shrink-0">
              <a
                href="#faq"
                className="mp-focus-ring rounded-[var(--radius-xs)] hover:text-[var(--color-text-primary)] transition-colors duration-[var(--motion-duration-instant)]"
              >
                Kontrol Privasi
              </a>
              <span aria-hidden="true">|</span>
              <a
                href="#faq"
                className="mp-focus-ring rounded-[var(--radius-xs)] hover:text-[var(--color-text-primary)] transition-colors duration-[var(--motion-duration-instant)]"
              >
                Disclaimer Medis
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
