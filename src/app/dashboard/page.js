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
      accent: "bg-rose-50 text-rose-700",
    },
    {
      label: "Riwayat Kondisi",
      count: countsByCategory.CONDITION,
      href: "/dashboard/medis",
      icon: Activity,
      accent: "bg-amber-50 text-amber-700",
    },
    {
      label: "Obat Rutin",
      count: countsByCategory.MEDICATION,
      href: "/dashboard/medis",
      icon: Pill,
      accent: "bg-sky-50 text-sky-700",
    },
    {
      label: "Kontak Darurat",
      count: contactCount,
      href: "/dashboard/kontak",
      icon: PhoneCall,
      accent: "bg-teal-50 text-teal-700",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Ringkasan MediPass
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            Halo, {displayName}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pastikan data medis dan kontak darurat Anda selalu mutakhir.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {profile?.bloodType ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm font-semibold text-rose-800">
              Gol. Darah: {profile.bloodType}
            </span>
          ) : (
            <Link
              href="/dashboard/profil"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <User className="h-3.5 w-3.5" />
              Lengkapi Golongan Darah
            </Link>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-teal-300 transition-colors"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <ArrowRight className="h-4 w-4 text-slate-300 group-hover:text-teal-600 transition-colors" />
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-900">
                {card.count}
              </p>
              <p className="text-sm font-medium text-slate-600 mt-0.5">
                {card.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* QR Status Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-start gap-4">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-700 shrink-0">
            <QrCode className="h-6 w-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                Status QR Darurat
              </h2>
              {activeQr ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Aktif
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  <Clock className="h-3.5 w-3.5" />
                  Belum Dibuat
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 mt-1">
              {enabledFieldsCount} dari 7 kolom informasi darurat diaktifkan untuk
              tampilan publik saat QR dipindai.
            </p>
          </div>
        </div>

        <Link
          href="/dashboard/qr"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 transition-colors shrink-0"
        >
          Kelola QR Saya
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Disclaimer */}
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:p-5 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-amber-800 leading-relaxed">
          <strong>Catatan Medis:</strong> MediPass adalah sistem informasi medis
          pribadi untuk rujukan cepat kondisi darurat. Aplikasi ini bukan alat
          diagnosis medis dan bukan pengganti rekam medis resmi rumah sakit
          atau dokter.
        </p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Memuat ringkasan dashboard...
        </div>
      }
    >
      <DashboardSummaryContent />
    </Suspense>
  );
}
