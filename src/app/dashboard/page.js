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

async function DashboardSummaryContent() {
  const session = await getCurrentUser();
  if (!session) {
    redirect("/login");
  }
  if (session.role === "ADMIN") {
    redirect("/admin");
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
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Ringkasan MediPass
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Halo, {displayName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Pastikan data medis dan kontak darurat Anda selalu mutakhir.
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
            <Button asChild variant="secondary" size="sm" className="font-semibold">
              <Link href="/dashboard/profil">
                <User />
                Lengkapi Golongan Darah
              </Link>
            </Button>
          )}
        </div>
      </header>

      {/* Stats Grid (Tanpa Border Card) */}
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

      {/* QR Status Card (Tanpa Border Card) */}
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

      {/* Disclaimer Medis (Tanpa Border) */}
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
          <Skeleton className="h-28 rounded-xl" />
        </div>
      }
    >
      <DashboardSummaryContent />
    </Suspense>
  );
}
