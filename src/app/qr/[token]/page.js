import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import prisma from "@/lib/prisma";
import {
  isValidQrTokenFormat,
  buildQrLookupWhere,
  normalizeQrFieldSettingsMap,
  filterPublicQrData,
} from "@/lib/qr";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Informasi Medis Darurat | MediPass",
  description: "Halaman rujukan cepat informasi medis darurat MediPass.",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

const MEDICAL_SECTIONS = [
  {
    key: "allergies",
    itemPrefix: "Alergi",
    indexLabel: "01",
    title: "Alergi Penting",
    subtitle: "Cek riwayat alergi sebelum memberi obat atau tindakan.",
    emptyText: "Pemilik kartu belum menambahkan catatan alergi.",
    priority: true,
    motif: "ecg",
  },
  {
    key: "conditions",
    itemPrefix: "Kondisi",
    indexLabel: "02",
    title: "Riwayat Kondisi",
    subtitle: "Kondisi medis bawaan yang perlu diketahui penolong.",
    emptyText: "Pemilik kartu belum menambahkan riwayat kondisi.",
    priority: false,
    motif: "card",
  },
  {
    key: "medications",
    itemPrefix: "Obat",
    indexLabel: "03",
    title: "Obat Rutin / Aktif",
    subtitle: "Obat yang rutin dipakai pasien saat ini.",
    emptyText: "Pemilik kartu belum menambahkan daftar obat rutin.",
    priority: false,
    motif: "capsule",
  },
];

const SHORT_STATUS_MAX_LENGTH = 24;

function formatDateId(isoDate) {
  if (!isoDate) return null;
  try {
    return new Date(isoDate).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return null;
  }
}

function PhoneIcon({ className = "size-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function SectionMotif({ type }) {
  if (type === "ecg") {
    return (
      <svg
        viewBox="0 0 120 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="h-6 w-20 shrink-0 opacity-30 text-[var(--color-emergency-accent)]"
      >
        <path
          d="M0 20 H28 L38 6 L48 30 L58 12 L66 20 H120"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (type === "card") {
    return (
      <svg
        viewBox="0 0 36 36"
        fill="none"
        aria-hidden="true"
        className="size-7 shrink-0 opacity-25 text-[var(--color-text-primary)]"
      >
        <rect
          x="5"
          y="5"
          width="26"
          height="26"
          rx="4"
          stroke="currentColor"
          strokeWidth="2"
        />
        <rect x="11" y="11" width="14" height="14" rx="2" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className="size-7 shrink-0 opacity-25 text-[var(--color-accent-medical)]"
    >
      <rect
        x="7"
        y="12"
        width="22"
        height="12"
        rx="6"
        transform="rotate(-35 18 18)"
        stroke="currentColor"
        strokeWidth="2"
      />
      <line
        x1="14"
        y1="14"
        x2="22"
        y2="22"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function InvalidQrView() {
  return (
    <div className="mp-surface-raised min-h-dvh px-4 py-10 flex items-center justify-center">
      <main className="w-full max-w-md rounded-2xl border mp-border-tertiary bg-[var(--color-surface-muted)] p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between">
          <span
            aria-hidden="true"
            className="inline-flex size-10 items-center justify-center rounded-lg bg-[#b91c1c]/10 text-[var(--color-emergency-accent)]"
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M15 9l-6 6M9 9l6 6" />
            </svg>
          </span>
          <span className="font-mono text-sm font-bold text-[var(--color-emergency-accent)]">
            NONAKTIF
          </span>
        </div>

        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--color-text-primary)]">
            QR Code Tidak Valid atau Dinonaktifkan
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            Tautan informasi medis darurat ini tidak ditemukan, telah dicabut
            oleh pemiliknya, atau akun terkait sedang tidak aktif.
          </p>
        </div>

        <div className="border-t mp-border-tertiary pt-4 space-y-3">
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            Jika ini situasi gawat darurat medis, segera hubungi layanan darurat
            setempat (<strong className="font-mono tabular-nums text-[var(--color-emergency-accent)]">112 / 119</strong>) atau fasilitas kesehatan terdekat.
          </p>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <a
              href="tel:112"
              className="mp-focus-ring inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--color-emergency-accent)] px-4 py-2.5 text-sm font-bold text-white transition-colors duration-[var(--motion-duration-instant)] hover:bg-[#991b1b] active:translate-y-px"
            >
              <PhoneIcon className="size-4 shrink-0" />
              <span className="font-mono tabular-nums">Hubungi 112 / 119</span>
            </a>

            <Link
              href="/"
              className="mp-btn-secondary mp-focus-ring inline-flex min-h-11 flex-1 items-center justify-center px-4 py-2.5 text-sm font-semibold"
            >
              Kembali ke Beranda MediPass
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

function EmergencyContactItem({ contact, indexNumber, isGrid = false }) {
  const itemClass = isGrid
    ? "py-3.5 first:pt-0 last:pb-0 md:py-0 md:pt-4 md:border-t md:border-white/20 flex flex-col justify-between gap-2.5 md:gap-3"
    : "py-3.5 first:pt-0 last:pb-0 flex flex-col justify-between gap-2.5";

  return (
    <li className={itemClass}>
      <div className="space-y-1 min-w-0">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-white/90 block">
          Kontak #{indexNumber}
          {indexNumber === 1 ? " (Utama)" : ""}
        </span>
        <p className="text-sm sm:text-base font-bold text-white break-words">
          {contact.name}
        </p>
        {contact.relationship && (
          <p className="text-xs sm:text-sm text-white/90 break-words leading-relaxed">
            {contact.relationship}
          </p>
        )}
      </div>

      <a
        href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
        className="mp-focus-ring-light inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[var(--color-surface-muted)] px-4 py-2.5 text-sm font-bold text-[var(--color-text-primary)] transition-colors duration-[var(--motion-duration-instant)] hover:bg-[var(--color-surface-raised)] active:translate-y-px"
      >
        <PhoneIcon className="size-4 shrink-0 text-[var(--color-accent-medical)]" />
        <span className="font-mono tabular-nums break-all">
          Hubungi {contact.phone}
        </span>
      </a>
    </li>
  );
}

function MedicalBentoCard({ section, items, indexNumber, className = "" }) {
  const isPriority = section.priority;

  return (
    <article
      className={`rounded-2xl border mp-border-tertiary bg-[var(--color-surface-muted)] p-6 sm:p-7 xl:p-8 flex flex-col ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        {isPriority ? (
          <>
            <div className="flex items-center gap-3 min-w-0">
              <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--color-emergency-accent)] shrink-0">
                {indexNumber}
              </span>
              <SectionMotif type={section.motif} />
            </div>
            <span className="shrink-0 rounded-md bg-[var(--color-emergency-accent)] px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white">
              Prioritas Medis
            </span>
          </>
        ) : (
          <>
            <span className="font-mono text-2xl font-bold tracking-tight tabular-nums text-[var(--color-accent-medical)]">
              {indexNumber}
            </span>
            <SectionMotif type={section.motif} />
          </>
        )}
      </div>

      <div className="mt-4 space-y-1">
        <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-text-primary)] break-words">
          {section.title}
        </h2>
        <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
          {section.subtitle}
        </p>
      </div>

      <div className="mt-5 border-t mp-border-tertiary pt-4">
        {items.length === 0 ? (
          <p className="text-sm text-[#475569]">{section.emptyText}</p>
        ) : (
          <ul className="divide-y divide-[var(--color-text-tertiary)]/60">
            {items.map((item, idx) => {
              const trimmedStatus =
                typeof item.status === "string" ? item.status.trim() : "";
              const hasStatus = trimmedStatus.length > 0;
              const isShortStatus =
                hasStatus && trimmedStatus.length <= SHORT_STATUS_MAX_LENGTH;

              return (
                <li
                  key={item.id}
                  className="py-4 first:pt-0 last:pb-0 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold uppercase tracking-wider ${
                        isPriority
                          ? "text-[var(--color-emergency-accent)]"
                          : "text-[var(--color-accent-medical)]"
                      }`}
                    >
                      {section.itemPrefix} #{idx + 1}
                    </span>
                    {isShortStatus && (
                      <span
                        className={
                          isPriority
                            ? "rounded-md bg-[var(--color-emergency-accent)] px-2.5 py-0.5 text-xs font-bold text-white"
                            : "rounded-md bg-[var(--color-surface-raised)] px-2.5 py-0.5 text-xs font-semibold text-[var(--color-text-primary)]"
                        }
                      >
                        {trimmedStatus}
                      </span>
                    )}
                  </div>

                  <p className="text-sm sm:text-base font-bold text-[var(--color-text-primary)] leading-snug break-words">
                    {item.title}
                  </p>

                  {hasStatus && !isShortStatus && (
                    <p
                      className={`rounded-lg px-3 py-2 text-xs sm:text-sm leading-relaxed break-words whitespace-pre-line ${
                        isPriority
                          ? "bg-[#fef2f2] text-[#991b1b]"
                          : "bg-[var(--color-surface-raised)] text-[var(--color-text-primary)]"
                      }`}
                    >
                      <span className="font-bold">Status:</span> {trimmedStatus}
                    </p>
                  )}

                  {item.description && (
                    <p className="whitespace-pre-line text-xs sm:text-sm text-[#475569] leading-relaxed break-words">
                      <span className="font-semibold text-[var(--color-text-primary)]">
                        Catatan:
                      </span>{" "}
                      {item.description}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </article>
  );
}

function PublicEmergencySkeleton() {
  return (
    <div
      className="mp-surface-raised min-h-dvh py-6 sm:py-8 xl:py-10"
      aria-busy="true"
      aria-live="polite"
    >
      <div className="mx-auto w-full container px-4 sm:px-6 space-y-5 xl:space-y-6">
        <p className="sr-only">Memuat informasi medis darurat...</p>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 xl:gap-6">
          <Skeleton className="h-64 w-full rounded-2xl bg-[var(--color-surface-strong)]/20 md:col-span-7" />
          <Skeleton className="h-64 w-full rounded-2xl bg-[var(--color-accent-medical)]/20 md:col-span-5" />
          <Skeleton className="h-72 w-full rounded-2xl bg-[var(--color-surface-muted)] md:col-span-5" />
          <Skeleton className="h-72 w-full rounded-2xl bg-[var(--color-surface-muted)] md:col-span-7" />
        </div>
      </div>
    </div>
  );
}

async function recordQrAccessLog(qrAccessId, event) {
  try {
    await prisma.qrAccessLog.create({
      data: {
        qrAccessId,
        event,
      },
    });
  } catch (error) {
    console.error("[QR_ACCESS_LOG_ERROR]", error?.code || error?.name || "UNKNOWN_ERROR");
  }
}

async function PublicEmergencyContent({ params }) {
  // Memastikan halaman publik QR selalu dieksekusi dinamis saat request (Next.js 16 cacheComponents).
  await connection();
  const { token } = await params;

  if (!isValidQrTokenFormat(token)) {
    return <InvalidQrView />;
  }

  const qrAccess = await prisma.qrAccess.findUnique({
    where: buildQrLookupWhere(token),
    select: {
      id: true,
      userId: true,
      isActive: true,
      revokedAt: true,
      user: {
        select: {
          isActive: true,
          qrFieldSettings: {
            select: {
              fieldKey: true,
              isEnabled: true,
            },
          },
        },
      },
    },
  });

  if (!qrAccess) {
    return <InvalidQrView />;
  }

  if (!qrAccess.isActive || qrAccess.revokedAt !== null || !qrAccess.user?.isActive) {
    await recordQrAccessLog(qrAccess.id, "REVOKED_OR_INVALID");
    return <InvalidQrView />;
  }

  await recordQrAccessLog(qrAccess.id, "VALID_ACCESS");

  // Query hanya field yang diaktifkan agar data privat tidak diambil dari database.
  const enabledMap = normalizeQrFieldSettingsMap(qrAccess.user.qrFieldSettings);

  const profileSelect = {
    ...(enabledMap.fullName ? { fullName: true } : {}),
    ...(enabledMap.bloodType ? { bloodType: true } : {}),
    ...(enabledMap.birthDate ? { birthDate: true } : {}),
  };
  const needProfile = Object.keys(profileSelect).length > 0;
  const enabledCategories = [
    ...(enabledMap.allergies ? ["ALLERGY"] : []),
    ...(enabledMap.conditions ? ["CONDITION"] : []),
    ...(enabledMap.medications ? ["MEDICATION"] : []),
  ];

  const [profile, medicalRecords, emergencyContacts] = await Promise.all([
    needProfile
      ? prisma.profile.findUnique({
          where: { userId: qrAccess.userId },
          select: profileSelect,
        })
      : Promise.resolve(null),
    enabledCategories.length > 0
      ? prisma.medicalRecord.findMany({
          where: {
            userId: qrAccess.userId,
            category: { in: enabledCategories },
          },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            category: true,
            title: true,
            description: true,
            status: true,
            recordedAt: true,
          },
        })
      : Promise.resolve([]),
    enabledMap.emergencyContacts
      ? prisma.emergencyContact.findMany({
          where: { userId: qrAccess.userId },
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            name: true,
            relationship: true,
            phone: true,
          },
        })
      : Promise.resolve([]),
  ]);

  // Filter ulang di server sebelum render agar hanya field aktif yang masuk ke RSC payload.
  const { enabledFieldKeys, data } = filterPublicQrData({
    profile,
    medicalRecords,
    emergencyContacts,
    fieldSettings: qrAccess.user.qrFieldSettings,
  });

  const hasAllergies = "allergies" in data;
  const secondarySections = MEDICAL_SECTIONS.filter(
    (section) => !section.priority && section.key in data
  );
  const hasMedicalColumn = hasAllergies || secondarySections.length > 0;
  const hasContactsColumn = "emergencyContacts" in data;
  const contacts = hasContactsColumn ? data.emergencyContacts : [];
  const hasExtraContacts = contacts.length >= 3;
  const primaryContacts = hasExtraContacts ? contacts.slice(0, 1) : contacts;
  const extraContacts = hasExtraContacts ? contacts.slice(1) : [];
  const extraGridColsClass =
    extraContacts.length === 2
      ? "md:grid-cols-2"
      : extraContacts.length === 3
        ? "md:grid-cols-2 lg:grid-cols-3"
        : "md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";

  return (
    <div className="mp-surface-raised min-h-dvh py-6 sm:py-8 xl:py-10">
      <div className="mx-auto w-full container px-4 sm:px-6 space-y-5 xl:space-y-6">
        <main className="space-y-5 xl:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-12 md:gap-5 xl:gap-6 items-start">
            <section
              aria-labelledby="emergency-heading"
              className={`relative overflow-hidden rounded-2xl mp-surface-strong p-6 sm:p-7 xl:p-9 flex flex-col justify-between gap-6 ${
                hasContactsColumn ? "md:col-span-7 mb-5 md:mb-0" : "md:col-span-12"
              }`}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none select-none absolute -right-2 -bottom-4 font-extrabold tracking-tighter text-6xl xl:text-7xl opacity-[0.06]"
              >
                MEDIPASS.
              </span>

              <header className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-emergency-accent)] text-white"
                  >
                    <svg viewBox="0 0 16 16" fill="none" className="size-4">
                      <path
                        d="M8 2.5v11M2.5 8h11"
                        stroke="currentColor"
                        strokeWidth="2.4"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 min-w-0">
                    <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                      MediPass.
                    </span>
                    <span className="text-xs sm:text-sm font-medium text-[var(--color-text-tertiary)]">
                      Kartu Medis Darurat
                    </span>
                  </div>
                </div>

                <a
                  href="tel:112"
                  className="mp-focus-ring-light inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-white/10 px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors duration-[var(--motion-duration-instant)] hover:bg-[var(--color-emergency-accent)] active:translate-y-px"
                >
                  <PhoneIcon className="size-4 shrink-0" />
                  <span className="font-mono tabular-nums">
                    Panggil 112 / 119
                  </span>
                </a>
              </header>

              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[var(--color-text-tertiary)]">
                    {"fullName" in data
                      ? "Identitas Pemilik Kartu"
                      : "Kartu Medis Darurat"}
                  </p>
                  <h1
                    id="emergency-heading"
                    className="text-2xl sm:text-3xl xl:text-[34px] font-bold tracking-tight leading-tight text-white break-words"
                  >
                    {"fullName" in data
                      ? data.fullName || "Belum diisi"
                      : "Data Medis Darurat"}
                  </h1>
                  {!("fullName" in data) && (
                    <p className="text-sm text-[var(--color-text-tertiary)] leading-relaxed max-w-xl">
                      Pemilik kartu menyembunyikan namanya, sehingga hanya
                      catatan medis terpilih yang tampil.
                    </p>
                  )}
                </div>

                {"bloodType" in data && (
                  <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-1.5 rounded-xl bg-[var(--color-emergency-accent)] px-6 py-4 text-white shrink-0 min-w-[128px] xl:min-w-[140px]">
                    <span className="text-xs font-bold uppercase tracking-wider text-white">
                      Gol. Darah
                    </span>
                    <p className="text-3xl xl:text-4xl font-black tracking-tight tabular-nums leading-none">
                      {data.bloodType || "-"}
                    </p>
                  </div>
                )}
              </div>

              <div className="relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-white/15 pt-4 text-xs sm:text-sm text-[var(--color-text-tertiary)]">
                {"birthDate" in data ? (
                  <span className="font-mono tabular-nums">
                    Tanggal Lahir:{" "}
                    <strong className="font-semibold text-white">
                      {formatDateId(data.birthDate) || "Belum diisi"}
                    </strong>
                  </span>
                ) : (
                  <span>
                    Pemilik kartu mengizinkan data ini tampil saat darurat.
                  </span>
                )}
              </div>
            </section>

            {/* Gabungkan kartu kontak utama dan cadangan tanpa celah di mobile, lalu pisahkan ke baris penuh di desktop >= md. */}
            {hasContactsColumn && (
              <section
                aria-labelledby="heading-emergency-contacts"
                className={`bg-[var(--color-accent-medical)] text-white flex flex-col justify-between gap-5 md:col-span-5 ${
                  hasExtraContacts
                    ? "rounded-t-2xl rounded-b-none md:rounded-2xl px-6 pt-6 pb-3.5 sm:px-7 sm:pt-7 md:p-7 xl:p-8"
                    : "rounded-2xl p-6 sm:p-7 xl:p-8"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-white/90 block">
                      ICE
                    </span>
                    <h2
                      id="heading-emergency-contacts"
                      className="text-lg sm:text-xl font-bold tracking-tight text-white"
                    >
                      {hasExtraContacts ? (
                        <>
                          <span className="md:hidden">Kontak Darurat</span>
                          <span className="hidden md:inline">Kontak Utama</span>
                        </>
                      ) : (
                        "Kontak Darurat"
                      )}
                    </h2>
                    <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                      Tekan tombol nomor untuk langsung menelepon keluarga atau
                      wali.
                    </p>
                  </div>
                  <svg
                    viewBox="0 0 40 40"
                    fill="none"
                    aria-hidden="true"
                    className="shrink-0 size-8 opacity-30 text-white"
                  >
                    <path
                      d="M4 13V4h9M27 4h9v9M36 27v9h-9M13 36H4v-9"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>

                <div className="border-t border-white/20 pt-4">
                  {primaryContacts.length === 0 ? (
                    <p className="text-sm text-white/90">
                      Pemilik kartu belum menambahkan kontak darurat.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/20">
                      {primaryContacts.map((contact, idx) => (
                        <EmergencyContactItem
                          key={contact.id}
                          contact={contact}
                          indexNumber={idx + 1}
                        />
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            )}

            {hasExtraContacts && (
              <section
                aria-labelledby="heading-extra-contacts"
                className="rounded-b-2xl rounded-t-none md:rounded-2xl bg-[var(--color-accent-medical)] text-white px-6 pb-6 pt-0 sm:px-7 sm:pb-7 md:p-7 xl:p-8 flex flex-col md:gap-5 md:col-span-12"
              >
                <div className="hidden md:flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2.5">
                      <span className="font-mono text-xs font-bold uppercase tracking-wider text-white/90">
                        Kontak Tambahan
                      </span>
                      <span className="font-mono text-xs font-semibold text-white/90">
                        ({extraContacts.length} kontak)
                      </span>
                    </div>
                    <h2
                      id="heading-extra-contacts"
                      className="text-lg sm:text-xl font-bold tracking-tight text-white"
                    >
                      Kontak Darurat Lainnya
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-white/90">
                    Hubungi kontak cadangan berikut apabila kontak utama tidak
                    menjawab.
                  </p>
                </div>

                <div className="border-t border-white/20 pt-3.5 md:border-t-0 md:pt-0">
                  <ul
                    className={`divide-y divide-white/20 md:divide-y-0 md:grid md:gap-6 ${extraGridColsClass}`}
                  >
                    {extraContacts.map((contact, idx) => (
                      <EmergencyContactItem
                        key={contact.id}
                        contact={contact}
                        indexNumber={idx + 2}
                        isGrid
                      />
                    ))}
                  </ul>
                </div>
              </section>
            )}
          </div>

          {enabledFieldKeys.length === 0 ? (
            <section className="rounded-2xl border mp-border-tertiary bg-[var(--color-surface-muted)] p-6 sm:p-10 text-center space-y-3">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--color-text-primary)]">
                Tidak Ada Informasi Publik yang Diaktifkan
              </h2>
              <p className="mx-auto max-w-md text-sm text-[#475569] leading-relaxed">
                Pemilik kartu belum membuka akses kolom medis mana pun untuk
                ditampilkan di halaman ini.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-3">
                <a
                  href="tel:112"
                  className="mp-focus-ring inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[var(--color-emergency-accent)] px-4 py-2.5 text-sm font-bold text-white transition-colors duration-[var(--motion-duration-instant)] hover:bg-[#991b1b] active:translate-y-px"
                >
                  <PhoneIcon className="size-4 shrink-0" />
                  <span className="font-mono tabular-nums">Panggil 112 / 119</span>
                </a>
                <Link
                  href="/"
                  className="mp-btn-secondary mp-focus-ring inline-flex min-h-11 items-center justify-center px-4 py-2.5 text-sm font-semibold"
                >
                  Ke Beranda MediPass
                </Link>
              </div>
            </section>
          ) : (
            hasMedicalColumn && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 xl:gap-6 items-stretch">
                {hasAllergies && (
                  <MedicalBentoCard
                    section={MEDICAL_SECTIONS[0]}
                    items={data.allergies}
                    indexNumber="01"
                    className={
                      secondarySections.length > 0
                        ? "md:col-span-5 h-full"
                        : "md:col-span-12"
                    }
                  />
                )}

                {secondarySections.length > 0 && (
                  <div
                    className={`grid grid-cols-1 gap-5 xl:gap-6 items-stretch ${
                      secondarySections.length === 2 ? "sm:grid-cols-2" : ""
                    } ${hasAllergies ? "md:col-span-7" : "md:col-span-12"}`}
                  >
                    {secondarySections.map((section, idx) => (
                      <MedicalBentoCard
                        key={section.key}
                        section={section}
                        items={data[section.key]}
                        indexNumber={
                          hasAllergies ? `0${idx + 2}` : `0${idx + 1}`
                        }
                        className="h-full"
                      />
                    ))}
                  </div>
                )}
              </div>
            )
          )}
        </main>

        <footer className="rounded-2xl border mp-border-tertiary bg-[var(--color-surface-muted)] p-4 sm:p-6 text-xs sm:text-sm text-[#475569] leading-relaxed">
          <strong className="text-[var(--color-text-primary)]">
            Disclaimer Medis:
          </strong>{" "}
          Pemilik akun MediPass mengisi data ini sendiri sebagai rujukan cepat
          pertolongan pertama. Halaman ini bukan alat diagnosis dokter dan bukan
          rekam medis resmi rumah sakit.
        </footer>
      </div>
    </div>
  );
}

export default function PublicQrPage({ params }) {
  return (
    <Suspense fallback={<PublicEmergencySkeleton />}>
      <PublicEmergencyContent params={params} />
    </Suspense>
  );
}
