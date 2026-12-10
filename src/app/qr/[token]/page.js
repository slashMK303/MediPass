import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import {
  ShieldAlert,
  Activity,
  Pill,
  PhoneCall,
  User,
  Droplets,
  Calendar,
  AlertTriangle,
  ShieldCheck,
  XCircle,
  Lock,
} from "lucide-react";
import prisma from "@/lib/prisma";
import {
  isValidQrTokenFormat,
  buildQrLookupWhere,
  normalizeQrFieldSettingsMap,
  filterPublicQrData,
} from "@/lib/qr";

export const metadata = {
  title: "Informasi Medis Darurat — MediPass",
  description: "Halaman rujukan cepat informasi medis darurat MediPass.",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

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
    <div className="min-h-screen bg-slate-100 px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border-2 border-rose-300 bg-white p-6 sm:p-8 text-center shadow-sm">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 mb-4">
          <XCircle className="h-8 w-8" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          QR Code Tidak Valid atau Dinonaktifkan
        </h1>
        <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
          Tautan informasi medis darurat ini tidak ditemukan, telah dicabut oleh
          pemiliknya, atau akun terkait sedang tidak aktif.
        </p>
        <div className="mt-6 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
          Jika ini situasi gawat darurat medis, segera hubungi layanan darurat
          setempat (<strong>112 / 119</strong>) atau fasilitas kesehatan terdekat.
        </div>
        <div className="mt-5">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            Kembali ke Beranda MediPass
          </Link>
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

  const hasIdentitySection =
    "fullName" in data || "bloodType" in data || "birthDate" in data;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 pb-12">
      {/* Banner Darurat Kontras Tinggi */}
      <header className="bg-rose-700 text-white shadow-sm">
        <div className="mx-auto max-w-2xl px-4 py-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-6 w-6 shrink-0" />
              <span className="text-sm font-bold uppercase tracking-wider">
                MediPass Darurat
              </span>
            </div>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              Akses Publik Tanpa Login
            </span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">
            Informasi Medis Darurat
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-rose-100">
            Ditampilkan sesuai izin privasi pemilik kartu untuk keperluan pertolongan pertama.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 mt-6 space-y-5">
        {enabledFieldKeys.length === 0 ? (
          <section className="rounded-2xl border border-slate-300 bg-white p-6 text-center shadow-xs">
            <Lock className="h-8 w-8 text-slate-400 mx-auto mb-3" />
            <h2 className="text-base font-bold text-slate-900">
              Tidak Ada Informasi Publik yang Diaktifkan
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              QR Code ini aktif, namun pemilik belum mengizinkan kolom informasi
              medis apa pun untuk ditampilkan secara publik.
            </p>
          </section>
        ) : (
          <>
            {/* Identitas Dasar */}
            {hasIdentitySection && (
              <section className="rounded-2xl border-2 border-slate-300 bg-white p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="space-y-2">
                    {"fullName" in data && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5" />
                          Nama Pemilik
                        </p>
                        <p className="text-xl sm:text-2xl font-extrabold text-slate-950 mt-0.5">
                          {data.fullName || "Belum diisi"}
                        </p>
                      </div>
                    )}

                    {"birthDate" in data && (
                      <p className="text-sm font-medium text-slate-700 flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        Tanggal Lahir:{" "}
                        <strong className="text-slate-950">
                          {formatDateId(data.birthDate) || "Belum diisi"}
                        </strong>
                      </p>
                    )}
                  </div>

                  {"bloodType" in data && (
                    <div className="rounded-2xl border-2 border-rose-300 bg-rose-50 px-5 py-3 text-center shrink-0">
                      <p className="text-xs font-bold uppercase tracking-wider text-rose-700 flex items-center justify-center gap-1">
                        <Droplets className="h-3.5 w-3.5" />
                        Gol. Darah
                      </p>
                      <p className="text-3xl font-black text-rose-800 mt-0.5">
                        {data.bloodType || "-"}
                      </p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Alergi (Prioritas Kontras Tinggi) */}
            {"allergies" in data && (
              <section className="rounded-2xl border-2 border-rose-300 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-rose-800 mb-3">
                  <ShieldAlert className="h-5 w-5 shrink-0" />
                  <h2 className="text-lg font-extrabold uppercase tracking-wide">
                    Alergi Penting
                  </h2>
                </div>

                {data.allergies.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Tidak ada catatan alergi yang dicantumkan.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {data.allergies.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-950">
                            {item.title}
                          </span>
                          {item.status && (
                            <span className="rounded-full bg-rose-700 px-2.5 py-0.5 text-xs font-bold text-white">
                              {item.status}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="mt-1 text-sm text-slate-800 whitespace-pre-line">
                            {item.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* Riwayat Kondisi Medis */}
            {"conditions" in data && (
              <section className="rounded-2xl border-2 border-amber-300 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-amber-900 mb-3">
                  <Activity className="h-5 w-5 shrink-0" />
                  <h2 className="text-lg font-extrabold uppercase tracking-wide">
                    Riwayat Kondisi Medis
                  </h2>
                </div>

                {data.conditions.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Tidak ada riwayat kondisi medis yang dicantumkan.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {data.conditions.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-950">
                            {item.title}
                          </span>
                          {item.status && (
                            <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-950">
                              {item.status}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="mt-1 text-sm text-slate-800 whitespace-pre-line">
                            {item.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* Obat Rutin / Aktif */}
            {"medications" in data && (
              <section className="rounded-2xl border-2 border-sky-300 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-sky-900 mb-3">
                  <Pill className="h-5 w-5 shrink-0" />
                  <h2 className="text-lg font-extrabold uppercase tracking-wide">
                    Obat Rutin / Aktif
                  </h2>
                </div>

                {data.medications.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Tidak ada daftar obat rutin yang dicantumkan.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {data.medications.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-sky-200 bg-sky-50/60 p-3.5"
                      >
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-base font-bold text-slate-950">
                            {item.title}
                          </span>
                          {item.status && (
                            <span className="rounded-full bg-sky-200 px-2.5 py-0.5 text-xs font-bold text-sky-950">
                              {item.status}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="mt-1 text-sm text-slate-800 whitespace-pre-line">
                            {item.description}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* Kontak Darurat */}
            {"emergencyContacts" in data && (
              <section className="rounded-2xl border-2 border-teal-400 bg-white p-5 shadow-xs">
                <div className="flex items-center gap-2 text-teal-900 mb-3">
                  <PhoneCall className="h-5 w-5 shrink-0" />
                  <h2 className="text-lg font-extrabold uppercase tracking-wide">
                    Kontak Darurat
                  </h2>
                </div>

                {data.emergencyContacts.length === 0 ? (
                  <p className="text-sm text-slate-600">
                    Tidak ada kontak darurat yang dicantumkan.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {data.emergencyContacts.map((contact) => (
                      <li
                        key={contact.id}
                        className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                      >
                        <div>
                          <p className="text-base font-bold text-slate-950">
                            {contact.name}
                          </p>
                          {contact.relationship && (
                            <p className="text-xs font-semibold text-teal-900 mt-0.5">
                              {contact.relationship}
                            </p>
                          )}
                        </div>

                        <a
                          href={`tel:${contact.phone.replace(/[^+\d]/g, "")}`}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-bold text-white shadow-xs hover:bg-teal-800 transition-colors"
                        >
                          <PhoneCall className="h-4 w-4" />
                          Hubungi {contact.phone}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}

        {/* Disclaimer Medis */}
        <footer className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-800 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-900 leading-relaxed">
            <strong>Disclaimer:</strong> Informasi ini diisi secara mandiri oleh
            pemilik akun MediPass sebagai rujukan cepat saat darurat. Halaman ini{" "}
            <strong>bukan alat diagnosis medis</strong> dan{" "}
            <strong>bukan rekam medis resmi rumah sakit atau klinik</strong>.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default function PublicQrPage({ params }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6 text-sm font-medium text-slate-600">
          Memuat informasi medis darurat...
        </div>
      }
    >
      <PublicEmergencyContent params={params} />
    </Suspense>
  );
}
