import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ShieldAlert,
  Activity,
  Pill,
  PhoneCall,
  Droplets,
  Calendar,
  ShieldX,
  Lock,
  Info,
  Users,
  Plus,
  ShieldCheck,
} from "lucide-react";
import prisma from "@/lib/prisma";
import {
  isValidQrTokenFormat,
  buildQrLookupWhere,
  normalizeQrFieldSettingsMap,
  filterPublicQrData,
} from "@/lib/qr";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemHeader,
  ItemTitle,
} from "@/components/ui/item";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Informasi Medis Darurat — MediPass",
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
    title: "Alergi Penting",
    subtitle: "Periksa sebelum pemberian obat atau tindakan",
    badgeText: "Prioritas",
    emptyText: "Tidak ada catatan alergi yang dicantumkan.",
    icon: ShieldAlert,
    priority: true,
  },
  {
    key: "conditions",
    title: "Riwayat Kondisi",
    subtitle: "Diagnosis kronis terkait",
    emptyText: "Tidak ada riwayat kondisi medis yang dicantumkan.",
    icon: Activity,
    priority: false,
  },
  {
    key: "medications",
    title: "Obat Rutin / Aktif",
    subtitle: "Terapi atau dosis berkala",
    emptyText: "Tidak ada daftar obat rutin yang dicantumkan.",
    icon: Pill,
    priority: false,
  },
];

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

function InvalidQrView() {
  return (
    <div className="min-h-dvh bg-[var(--color-surface-raised)] px-4 py-12 flex items-center justify-center">
      <Card className="w-full max-w-md border-0 shadow-none rounded-2xl py-8 text-center">
        <CardContent className="space-y-5 px-6 sm:px-8">
          <div className="mx-auto inline-flex size-12 items-center justify-center rounded-xl bg-destructive/10 text-[var(--color-emergency-accent)]">
            <ShieldX className="size-6" />
          </div>

          <div className="space-y-1.5">
            <h1 className="text-xl font-bold tracking-tight text-foreground">
              QR Code Tidak Valid atau Dinonaktifkan
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Tautan informasi medis darurat ini tidak ditemukan, telah dicabut
              oleh pemiliknya, atau akun terkait sedang tidak aktif.
            </p>
          </div>

          <Alert className="border-0 bg-[var(--color-surface-raised)] text-left rounded-xl p-4">
            <PhoneCall className="text-[var(--color-emergency-accent)]" />
            <AlertDescription className="text-xs text-foreground/80 leading-relaxed">
              <span>
                Jika ini situasi gawat darurat medis, segera hubungi layanan
                darurat setempat (
                <strong className="text-[var(--color-emergency-accent)] font-mono tabular-nums">
                  112 / 119
                </strong>
                ) atau fasilitas kesehatan terdekat.
              </span>
            </AlertDescription>
          </Alert>

          <div>
            <Button
              asChild
              className="rounded-xl bg-[var(--color-surface-strong)] text-white hover:bg-[var(--color-surface-strong)]/90 transition-colors duration-[var(--motion-duration-instant)]"
            >
              <Link href="/">Kembali ke Beranda MediPass</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MedicalSectionCard({ section, items }) {
  const Icon = section.icon;
  const isPriority = section.priority;

  return (
    <Card className="border-0 shadow-none rounded-2xl gap-4 py-5 sm:py-6">
      <CardHeader className="px-5 sm:px-6 gap-1.5">
        <div className="flex items-start gap-3 min-w-0">
          <span
            className={
              isPriority
                ? "inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-[var(--color-emergency-accent)]"
                : "inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
            }
          >
            <Icon className={isPriority ? "size-5" : "size-4.5"} />
          </span>
          <div className="min-w-0">
            <CardTitle
              className={
                isPriority
                  ? "text-base font-bold tracking-tight text-foreground"
                  : "text-sm sm:text-base font-bold tracking-tight text-foreground"
              }
            >
              {section.title}
            </CardTitle>
            <CardDescription className="text-xs mt-0.5">
              {section.subtitle}
            </CardDescription>
          </div>
        </div>
        {section.badgeText && (
          <CardAction>
            <Badge className="bg-destructive/10 text-[var(--color-emergency-accent)] hover:bg-destructive/15 border-0 font-bold">
              {section.badgeText}
            </Badge>
          </CardAction>
        )}
      </CardHeader>

      <CardContent className="px-5 sm:px-6">
        {items.length === 0 ? (
          <p className="text-xs sm:text-sm text-muted-foreground rounded-xl bg-[var(--color-surface-raised)] px-4 py-3">
            {section.emptyText}
          </p>
        ) : (
          <ItemGroup className={isPriority ? "gap-2.5" : "gap-2"}>
            {items.map((item) => (
              <Item
                key={item.id}
                role="listitem"
                variant="muted"
                className={
                  isPriority
                    ? "rounded-xl bg-destructive/[0.05] p-4 border-0 items-start"
                    : "rounded-xl bg-[var(--color-surface-raised)] p-3.5 border-0 items-start"
                }
              >
                <ItemContent className="gap-1.5 min-w-0">
                  <ItemHeader className="flex-wrap gap-2">
                    <ItemTitle
                      className={
                        isPriority
                          ? "text-sm sm:text-base font-bold text-foreground break-words"
                          : "text-sm font-bold text-foreground break-words"
                      }
                    >
                      {item.title}
                    </ItemTitle>
                    {item.status && (
                      <Badge
                        variant={isPriority ? "destructive" : "secondary"}
                        className={
                          isPriority
                            ? "bg-[var(--color-emergency-accent)] text-white font-bold"
                            : "bg-background text-foreground/80 font-semibold"
                        }
                      >
                        {item.status}
                      </Badge>
                    )}
                  </ItemHeader>
                  {item.description && (
                    <ItemDescription className="line-clamp-none whitespace-pre-line text-xs sm:text-sm text-foreground/80 leading-relaxed">
                      {item.description}
                    </ItemDescription>
                  )}
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        )}
      </CardContent>
    </Card>
  );
}

function PublicEmergencySkeleton() {
  return (
    <div className="min-h-dvh bg-[var(--color-surface-raised)] py-4 sm:py-6">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-4">
        <Skeleton className="h-14 w-full rounded-2xl bg-card" />
        <Skeleton className="h-44 w-full rounded-2xl bg-[var(--color-surface-strong)]/20" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Skeleton className="h-56 w-full rounded-2xl bg-card lg:col-span-7" />
          <Skeleton className="h-56 w-full rounded-2xl bg-card lg:col-span-5" />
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
  // Memastikan halaman publik QR selalu dieksekusi dinamis saat request (Next.js 16 cacheComponents)
  await connection();
  const { token } = await params;

  if (!isValidQrTokenFormat(token)) {
    return <InvalidQrView />;
  }

  // Tahap 1: Validasi token, status aktif QR, status aktif akun, & pengaturan privasi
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

  // Tahap 2 (Defense-in-Depth AT-04):
  // Hanya query data dari database untuk field/kategori yang benar-benar isEnabled === true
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

  // Tahap 3: Filter akhir server-side sehingga hanya field aktif yang dikirim ke JSX / RSC payload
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

  return (
    <div className="min-h-dvh bg-[var(--color-surface-raised)] text-foreground py-4 sm:py-6">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-4">
        {/* Top Minimal Utility Bar */}
        <nav
          aria-label="Utilitas darurat"
          className="flex items-center justify-between gap-3 rounded-2xl bg-card px-4 py-3 sm:px-5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-emergency-accent)] text-white"
              aria-hidden="true"
            >
              <Plus className="size-4 stroke-[2.75]" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight text-foreground truncate">
                MediPass
              </p>
              <p className="text-[11px] font-medium text-muted-foreground truncate">
                Rujukan Darurat Publik
              </p>
            </div>
          </div>
        </nav>

        {/* Deep Navy Emergency Identity Pass (Mirrors Physical Card) */}
        <header className="relative overflow-hidden rounded-2xl bg-[var(--color-surface-strong)] p-6 sm:p-7 text-white">
          <span
            aria-hidden="true"
            className="pointer-events-none select-none absolute -right-3 -bottom-4 text-6xl font-black tracking-tighter text-white/[0.05]"
          >
            MEDIPASS.
          </span>

          <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-white/10 text-white hover:bg-white/15 border-0 gap-1.5 px-3 py-1 text-[11px] font-semibold">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  Akses Publik Tanpa Login
                </Badge>
                <Badge className="bg-white/10 text-slate-300 hover:bg-white/15 border-0 px-2.5 py-1 text-[11px] font-medium">
                  <ShieldCheck className="size-3" />
                  Sesuai Izin Pemilik Kartu
                </Badge>
              </div>

              {"fullName" in data ? (
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Informasi Medis Darurat
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white break-words">
                    {data.fullName || "Belum diisi"}
                  </h1>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
                    Kartu Darurat Terverifikasi
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                    Informasi Medis Darurat
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-300">
                    Identitas nama disembunyikan oleh pemilik kartu; hanya data
                    medis yang diizinkan yang tampil.
                  </p>
                </div>
              )}

              {"birthDate" in data && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5 text-xs sm:text-sm text-slate-300">
                  <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                    <Calendar className="size-3.5 text-slate-400" />
                    Tanggal Lahir:{" "}
                    <strong className="text-white font-semibold">
                      {formatDateId(data.birthDate) || "Belum diisi"}
                    </strong>
                  </span>
                </div>
              )}
            </div>

            {"bloodType" in data && (
              <div className="flex sm:flex-col items-center justify-between sm:justify-center gap-2 rounded-2xl bg-[var(--color-emergency-accent)] px-5 py-3.5 text-white shrink-0 min-w-[120px]">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-white/90">
                  <Droplets className="size-3.5" />
                  <span>Gol. Darah</span>
                </div>
                <p className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums leading-none">
                  {data.bloodType || "-"}
                </p>
              </div>
            )}
          </div>
        </header>

        <main className="space-y-4">
          {enabledFieldKeys.length === 0 ? (
            <Card className="border-0 shadow-none rounded-2xl py-8">
              <Empty className="border-0 p-4 sm:p-6">
                <EmptyHeader>
                  <EmptyMedia
                    variant="icon"
                    className="size-12 rounded-xl bg-[var(--color-surface-raised)] text-muted-foreground"
                  >
                    <Lock className="size-6" />
                  </EmptyMedia>
                  <EmptyTitle className="text-lg font-bold tracking-tight">
                    Tidak Ada Informasi Publik yang Diaktifkan
                  </EmptyTitle>
                  <EmptyDescription className="text-xs sm:text-sm">
                    QR Code ini aktif, namun pemilik belum mengizinkan kolom
                    informasi medis apa pun untuk ditampilkan secara publik.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </Card>
          ) : (
            (hasMedicalColumn || hasContactsColumn) && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-start">
                {hasMedicalColumn && (
                  <div
                    className={
                      hasContactsColumn
                        ? "space-y-4 lg:col-span-7"
                        : "space-y-4 lg:col-span-12"
                    }
                  >
                    {hasAllergies && (
                      <MedicalSectionCard
                        section={MEDICAL_SECTIONS[0]}
                        items={data.allergies}
                      />
                    )}

                    {secondarySections.length > 0 && (
                      <div
                        className={
                          secondarySections.length === 2
                            ? "grid grid-cols-1 gap-4 sm:grid-cols-2"
                            : "grid grid-cols-1 gap-4"
                        }
                      >
                        {secondarySections.map((section) => (
                          <MedicalSectionCard
                            key={section.key}
                            section={section}
                            items={data[section.key]}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {hasContactsColumn && (
                  <div
                    className={
                      hasMedicalColumn
                        ? "space-y-4 lg:col-span-5"
                        : "space-y-4 lg:col-span-12"
                    }
                  >
                    <Card className="border-0 shadow-none rounded-2xl gap-4 py-5 sm:py-6">
                      <CardHeader className="px-5 sm:px-6 gap-1.5">
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Users className="size-5" />
                          </span>
                          <div className="min-w-0">
                            <CardTitle className="text-base font-bold tracking-tight text-foreground">
                              Kontak Darurat
                            </CardTitle>
                            <CardDescription className="text-xs mt-0.5">
                              Ketuk untuk panggilan langsung
                            </CardDescription>
                          </div>
                        </div>
                        <CardAction>
                          <Badge className="bg-primary/10 text-primary hover:bg-primary/15 border-0 font-bold">
                            ICE
                          </Badge>
                        </CardAction>
                      </CardHeader>

                      <CardContent className="px-5 sm:px-6">
                        {data.emergencyContacts.length === 0 ? (
                          <p className="text-xs sm:text-sm text-muted-foreground rounded-xl bg-[var(--color-surface-raised)] px-4 py-3">
                            Tidak ada kontak darurat yang dicantumkan.
                          </p>
                        ) : (
                          <ItemGroup className="gap-2.5">
                            {data.emergencyContacts.map((contact, idx) => (
                              <Item
                                key={contact.id}
                                role="listitem"
                                variant="muted"
                                className="flex-col items-stretch gap-3 rounded-xl bg-[var(--color-surface-raised)] p-4 border-0"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <div className="min-w-0">
                                    <p className="text-sm sm:text-base font-bold text-foreground truncate">
                                      {contact.name}
                                    </p>
                                    {contact.relationship && (
                                      <p className="text-xs font-medium text-muted-foreground mt-0.5">
                                        {contact.relationship}
                                      </p>
                                    )}
                                  </div>
                                  {idx === 0 && (
                                    <Badge
                                      variant="secondary"
                                      className="bg-background text-primary font-semibold shrink-0"
                                    >
                                      Utama
                                    </Badge>
                                  )}
                                </div>

                                <Button
                                  asChild
                                  className="w-full min-h-11 rounded-xl font-mono tabular-nums font-bold transition-colors duration-[var(--motion-duration-instant)]"
                                >
                                  <a
                                    href={`tel:${contact.phone.replace(
                                      /[^+\d]/g,
                                      ""
                                    )}`}
                                  >
                                    <PhoneCall className="size-4" />
                                    <span>Hubungi {contact.phone}</span>
                                  </a>
                                </Button>
                              </Item>
                            ))}
                          </ItemGroup>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            )
          )}

          {/* Disclaimer Medis */}
          <Alert className="border-0 rounded-2xl bg-card p-4 sm:p-5">
            <Info className="text-muted-foreground" />
            <AlertDescription className="text-xs text-muted-foreground leading-relaxed">
              <span>
                <strong className="text-foreground">Disclaimer Medis:</strong>{" "}
                Informasi ini diisi secara mandiri oleh pemilik akun MediPass
                sebagai rujukan cepat saat darurat. Halaman ini{" "}
                <strong className="text-foreground">
                  bukan alat diagnosis medis
                </strong>{" "}
                dan{" "}
                <strong className="text-foreground">
                  bukan rekam medis resmi rumah sakit atau klinik
                </strong>
                .
              </span>
            </AlertDescription>
          </Alert>
        </main>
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
