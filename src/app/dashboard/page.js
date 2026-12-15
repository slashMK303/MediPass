import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ShieldAlert,
  Activity,
  Pill,
  PhoneCall,
  QrCode,
  User,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import DashboardGuideDialog from "@/components/DashboardGuideDialog";

async function DashboardSummaryContent() {
  const session = await getCurrentUser();
  if (!session) {
    redirect("/login");
  }

  const [profile, medicalGroups, contactCount, activeQr, enabledFieldsCount] =
    await Promise.all([
      prisma.profile.findUnique({
        where: { userId: session.userId },
        select: { fullName: true, bloodType: true },
      }),
      prisma.medicalRecord.groupBy({
        by: ["category"],
        where: { userId: session.userId },
        _count: { _all: true },
      }),
      prisma.emergencyContact.count({
        where: { userId: session.userId },
      }),
      prisma.qrAccess.findFirst({
        where: {
          userId: session.userId,
          isActive: true,
          revokedAt: null,
        },
        select: { id: true, createdAt: true },
      }),
      prisma.qrFieldSetting.count({
        where: {
          userId: session.userId,
          isEnabled: true,
        },
      }),
    ]);

  const countsByCategory = {
    ALLERGY: 0,
    CONDITION: 0,
    MEDICATION: 0,
  };

  for (const group of medicalGroups) {
    if (group.category in countsByCategory) {
      countsByCategory[group.category] = group._count._all;
    }
  }

  const displayName = profile?.fullName || session.email;
  const hasCompleteProfile = Boolean(
    profile?.fullName?.trim() && profile?.bloodType?.trim()
  );
  const totalMedicalRecords =
    countsByCategory.ALLERGY +
    countsByCategory.CONDITION +
    countsByCategory.MEDICATION;
  const hasMedicalAndContact = totalMedicalRecords > 0 && contactCount > 0;
  const hasActiveQr = Boolean(activeQr);

  const onboardingSteps = [
    {
      title: "Lengkapi Profil & Golongan Darah",
      description: hasCompleteProfile
        ? `Nama lengkap dan golongan darah ${profile.bloodType} sudah tersimpan.`
        : "Isi nama lengkap dan golongan darah Anda di halaman Profil.",
      done: hasCompleteProfile,
      href: "/dashboard/profil",
      cta: hasCompleteProfile ? "Lihat Profil" : "Isi Profil",
    },
    {
      title: "Tambah Alergi & Kontak Darurat",
      description: hasMedicalAndContact
        ? `${totalMedicalRecords} catatan medis dan ${contactCount} kontak darurat siap ditampilkan.`
        : "Tambahkan minimal satu catatan alergi/medis serta satu kontak keluarga aktif.",
      done: hasMedicalAndContact,
      href: "/dashboard/medis",
      cta: hasMedicalAndContact ? "Kelola Data" : "Tambah Data",
    },
    {
      title: "Buat & Cetak Kartu QR",
      description: hasActiveQr
        ? `QR darurat aktif dengan ${enabledFieldsCount} kolom publik siap dipindai.`
        : "Aktifkan token QR, atur privasi data, lalu cetak kartu ukuran dompet Anda.",
      done: hasActiveQr,
      href: "/dashboard/qr",
      cta: hasActiveQr ? "Pratinjau & Cetak" : "Buat QR Sekarang",
    },
  ];

  const completedStepsCount = onboardingSteps.filter((step) => step.done).length;
  const progressPercent = Math.round(
    (completedStepsCount / onboardingSteps.length) * 100
  );

  const summaryCards = [
    {
      label: "Alergi",
      count: countsByCategory.ALLERGY,
      href: "/dashboard/medis",
      icon: ShieldAlert,
      accent: "bg-destructive/10 text-destructive",
    },
    {
      label: "Riwayat Kondisi",
      count: countsByCategory.CONDITION,
      href: "/dashboard/medis",
      icon: Activity,
      accent: "bg-amber-100 text-amber-800",
    },
    {
      label: "Obat Rutin",
      count: countsByCategory.MEDICATION,
      href: "/dashboard/medis",
      icon: Pill,
      accent: "bg-sky-100 text-sky-800",
    },
    {
      label: "Kontak Darurat",
      count: contactCount,
      href: "/dashboard/medis#kontak-darurat",
      icon: PhoneCall,
      accent: "bg-primary/10 text-primary",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Simpel Selaras Landing Page */}
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Halo, {displayName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Berikut ringkasan data medis Anda
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {profile?.bloodType ? (
            <Badge
              variant="secondary"
              className="bg-destructive/10 text-destructive border-transparent px-3.5 py-1.5 text-sm font-bold"
            >
              Gol. Darah: {profile.bloodType}
            </Badge>
          ) : (
            <Button asChild variant="secondary" size="sm" className="min-h-11 font-semibold">
              <Link href="/dashboard/profil">
                <User />
                Lengkapi Golongan Darah
              </Link>
            </Button>
          )}
          <DashboardGuideDialog variant="header" />
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="group block">
              <Card className="border-0 shadow-none h-full transition-colors group-hover:bg-card/85">
                <CardContent className="pt-1 flex flex-col justify-between gap-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground/40 group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold font-mono tabular-nums tracking-tight text-foreground">
                      {card.count}
                    </p>
                    <p className="text-sm font-medium text-muted-foreground mt-0.5">
                      {card.label}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      <Card className="border-0 shadow-none">
        <CardContent className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-bold tracking-tight text-foreground">
                Checklist Langkah Awal Kartu Darurat
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {completedStepsCount === onboardingSteps.length
                  ? "Seluruh langkah utama sudah terpenuhi. Kartu QR darurat Anda siap dipindai."
                  : "Selesaikan tiga langkah berikut agar data darurat Anda siap digunakan kapan saja."}
              </p>
            </div>

            <Badge
              variant="secondary"
              className={`w-fit font-mono tabular-nums text-xs font-bold border-transparent px-3 py-1.5 ${
                completedStepsCount === onboardingSteps.length
                  ? "bg-primary text-primary-foreground"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {completedStepsCount === onboardingSteps.length
                ? "3 / 3 Siap Darurat"
                : `${completedStepsCount} / 3 Selesai`}
            </Badge>
          </div>

          <div
            role="progressbar"
            aria-label="Progres persiapan kartu darurat"
            aria-valuemin={0}
            aria-valuemax={onboardingSteps.length}
            aria-valuenow={completedStepsCount}
            className="h-2 w-full overflow-hidden rounded-full bg-muted"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <ol className="divide-y divide-border/60">
            {onboardingSteps.map((step, idx) => (
              <li
                key={step.title}
                className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-bold ${
                      step.done
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground border border-border"
                    }`}
                  >
                    {step.done ? (
                      <Check className="h-4 w-4" strokeWidth={2.5} />
                    ) : (
                      idx + 1
                    )}
                  </span>
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-sm font-bold text-foreground">
                      {step.title}
                    </p>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>

                <Button
                  asChild
                  variant={step.done ? "secondary" : "default"}
                  size="sm"
                  className="min-h-11 font-semibold shrink-0 w-full sm:w-auto"
                >
                  <Link href={step.href}>
                    <span>{step.cta}</span>
                    <ArrowRight />
                  </Link>
                </Button>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-none">
        <CardContent className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary shrink-0">
              <QrCode className="h-6 w-6" />
            </span>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg font-bold tracking-tight text-foreground">
                  Status QR Darurat
                </h2>
                {activeQr ? (
                  <Badge
                    variant="secondary"
                    className="bg-primary/10 text-primary border-transparent font-semibold"
                  >
                    <CheckCircle2 />
                    Aktif
                  </Badge>
                ) : (
                  <Badge variant="secondary" className="text-muted-foreground font-semibold">
                    <Clock />
                    Belum Dibuat
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                <span className="font-mono tabular-nums font-semibold text-foreground">
                  {enabledFieldsCount}
                </span>{" "}
                dari 7 kolom informasi darurat diaktifkan untuk tampilan publik
                saat QR dipindai.
              </p>
            </div>
          </div>

          <Button asChild className="font-semibold shrink-0">
            <Link href="/dashboard/qr">
              Kelola QR Saya
              <ArrowRight />
            </Link>
          </Button>
        </CardContent>
      </Card>

      <Alert className="border-0 bg-amber-50/90 text-amber-900">
        <AlertTriangle className="h-4 w-4 text-amber-700" />
        <AlertDescription className="text-xs sm:text-sm text-amber-800 leading-relaxed">
          <span>
            <strong className="font-semibold text-amber-900">Catatan Medis:</strong>{" "}
            MediPass adalah sistem informasi medis pribadi untuk rujukan cepat
            kondisi darurat. Aplikasi ini bukan alat diagnosis medis dan bukan
            pengganti rekam medis resmi rumah sakit atau dokter.
          </span>
        </AlertDescription>
      </Alert>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <div className="space-y-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-8 w-64" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
          <Skeleton className="h-56 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      }
    >
      <DashboardSummaryContent />
    </Suspense>
  );
}
