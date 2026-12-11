"use client";

import { useEffect, useMemo, useState } from "react";
import {
  QrCode,
  ShieldCheck,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  History,
  XCircle,
} from "lucide-react";
import QrCardPreview from "@/components/QrCardPreview";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

function formatLogDateTime(iso) {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "-";
  }
}

export default function DashboardQrPage() {
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [generatingQr, setGeneratingQr] = useState(false);
  const [busyQrAction, setBusyQrAction] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [qr, setQr] = useState(null);
  const [profileSummary, setProfileSummary] = useState(null);
  const [fields, setFields] = useState([]);
  const [settings, setSettings] = useState({});
  const [savedSettings, setSavedSettings] = useState({});
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    let active = true;

    async function fetchQrState() {
      try {
        const res = await fetch("/api/qr", { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Gagal memuat pengaturan QR.");
          setLoading(false);
          return;
        }

        setQr(data.qr || null);
        setProfileSummary(data.profileSummary || null);
        setFields(Array.isArray(data.fields) ? data.fields : []);
        const nextSettings = data.settings || {};
        setSettings(nextSettings);
        setSavedSettings(nextSettings);
        setLogs(Array.isArray(data.logs) ? data.logs : []);
        setLoading(false);
      } catch {
        if (!active) return;
        setError("Tidak dapat terhubung ke server.");
        setLoading(false);
      }
    }

    fetchQrState();
    return () => {
      active = false;
      setError("");
      setSuccess("");
    };
  }, []);

  const enabledCount = useMemo(
    () => Object.values(settings).filter(Boolean).length,
    [settings]
  );

  const savedEnabledCount = useMemo(
    () => Object.values(savedSettings).filter(Boolean).length,
    [savedSettings]
  );

  const hasUnsavedChanges = useMemo(() => {
    return fields.some(
      (f) => Boolean(settings[f.key]) !== Boolean(savedSettings[f.key])
    );
  }, [fields, settings, savedSettings]);

  function handleToggleField(key) {
    setSuccess("");
    setError("");
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }

  async function handleSaveSettings(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSavingSettings(true);

    try {
      const res = await fetch("/api/qr", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal menyimpan pengaturan privasi.");
        setSavingSettings(false);
        return;
      }

      const updated = data.settings || settings;
      setSettings(updated);
      setSavedSettings(updated);
      setSuccess(data.message || "Pengaturan privasi QR berhasil disimpan.");
      setSavingSettings(false);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setSavingSettings(false);
    }
  }

  async function handleGenerateQr() {
    setError("");
    setSuccess("");
    setGeneratingQr(true);

    try {
      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate" }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Gagal membuat QR Code darurat.");
        setGeneratingQr(false);
        return;
      }

      setQr(data.qr || null);
      setSuccess(data.message || "QR Code darurat berhasil dibuat.");
      setGeneratingQr(false);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setGeneratingQr(false);
    }
  }

  async function handleQrSecurityAction(action) {
    setError("");
    setSuccess("");
    setBusyQrAction(action);

    try {
      const res = await fetch("/api/qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(
          data.error ||
            (action === "rotate"
              ? "Gagal merotasi QR Code."
              : "Gagal menonaktifkan QR Code.")
        );
        setBusyQrAction(null);
        return;
      }

      setQr(data.qr || null);
      setSuccess(
        data.message ||
          (action === "rotate"
            ? "QR Code berhasil dirotasi."
            : "QR Code berhasil dinonaktifkan.")
      );
      setBusyQrAction(null);
    } catch {
      setError("Tidak dapat terhubung ke server.");
      setBusyQrAction(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header Simpel Selaras Landing Page */}
      <header className="no-print space-y-1">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          QR Darurat Saya
        </h1>
        <p className="text-sm text-muted-foreground max-w-2xl">
          Atur informasi medis yang tampil saat QR dipindai, lalu unduh atau
          cetak kartu darurat Anda.
        </p>
      </header>

      {/* Alerts shadcn tanpa border */}
      {error && (
        <Alert variant="destructive" className="no-print border-0 bg-destructive/10">
          <AlertCircle />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert role="status" className="no-print border-0 bg-primary/10 text-primary">
          <CheckCircle2 className="text-primary" />
          <AlertDescription className="text-primary font-medium">
            {success}
          </AlertDescription>
        </Alert>
      )}

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          <Card className="lg:col-span-4 border-0 shadow-none">
            <CardHeader>
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-4 w-48" />
            </CardHeader>
            <CardContent className="space-y-4">
              <Skeleton className="mx-auto w-full max-w-[300px] aspect-[2/3] rounded-md" />
              <div className="grid grid-cols-2 gap-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-8 border-0 shadow-none">
            <CardHeader>
              <Skeleton className="h-5 w-52" />
              <Skeleton className="h-4 w-72" />
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
              <Skeleton className="h-14 w-full rounded-lg" />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-stretch">
          {/* Kolom Kiri: Kartu QR & Aksi Unduh/Cetak (Tanpa Border Card) */}
          <Card className="lg:col-span-4 border-0 shadow-none gap-4">
            <CardHeader className="no-print pb-0">
              <CardTitle className="text-lg font-bold tracking-tight">
                Kartu QR Darurat
              </CardTitle>
              <CardDescription className="text-sm">
                Siap unduh PNG & cetak ukuran saku
              </CardDescription>
              {!qr && (
                <CardAction>
                  <Badge variant="secondary" className="text-muted-foreground">
                    Belum Dibuat
                  </Badge>
                </CardAction>
              )}
            </CardHeader>

            <CardContent className="flex-1 flex flex-col">
              {qr ? (
                <QrCardPreview
                  qr={qr}
                  profileSummary={profileSummary}
                  enabledCount={savedEnabledCount}
                  showFullName={Boolean(savedSettings.fullName)}
                  showEmergencyContact={Boolean(savedSettings.emergencyContacts)}
                  onCopyError={(msg) => setError(msg)}
                  onRotate={() => handleQrSecurityAction("rotate")}
                  onRevoke={() => handleQrSecurityAction("revoke")}
                  busyAction={busyQrAction}
                />
              ) : (
                <Empty className="border-0 bg-muted/40 py-10">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <QrCode />
                    </EmptyMedia>
                    <EmptyTitle>Belum Ada QR Darurat Aktif</EmptyTitle>
                    <EmptyDescription>
                      Buat QR Code unik Anda untuk dibagikan atau dicetak sebagai
                      kartu darurat.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button
                      type="button"
                      onClick={handleGenerateQr}
                      disabled={generatingQr}
                      className="font-semibold"
                    >
                      {generatingQr ? (
                        <>
                          <Loader2 className="animate-spin" />
                          Membuat QR...
                        </>
                      ) : (
                        <>
                          <Sparkles />
                          Buat QR Darurat
                        </>
                      )}
                    </Button>
                  </EmptyContent>
                </Empty>
              )}
            </CardContent>
          </Card>

          {/* Kolom Kanan: Pengaturan Privasi Field (Tanpa Border Card & Tanpa Border Baris) */}
          <Card className="no-print lg:col-span-8 border-0 shadow-none gap-4 flex flex-col">
            <CardHeader className="pb-0">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary shrink-0" />
                <CardTitle className="text-lg font-bold tracking-tight">
                  Pengaturan Privasi Tampilan QR
                </CardTitle>
              </div>
              <CardDescription className="text-sm">
                Hanya kolom yang diaktifkan di bawah ini yang dikirim ke halaman
                publik QR.
              </CardDescription>
              <CardAction>
                <Badge
                  variant="secondary"
                  className="bg-primary/10 text-primary border-transparent font-mono tabular-nums font-bold px-3 py-1"
                >
                  {enabledCount} / {fields.length} aktif
                </Badge>
              </CardAction>
            </CardHeader>

            <form
              onSubmit={handleSaveSettings}
              className="flex-1 flex flex-col justify-between"
            >
              <CardContent className="space-y-2 pb-4">
                {fields.map((field) => {
                  const isEnabled = Boolean(settings[field.key]);
                  const switchId = `privacy-switch-${field.key}`;
                  return (
                    <div
                      key={field.key}
                      className={`flex items-center justify-between gap-4 rounded-xl px-4 py-3.5 transition-colors ${
                        isEnabled
                          ? "bg-primary/[0.06]"
                          : "bg-muted/40 hover:bg-muted/70"
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <Label
                          htmlFor={switchId}
                          className="text-sm sm:text-[15px] font-semibold text-foreground cursor-pointer"
                        >
                          {field.label}
                        </Label>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {field.description}
                        </p>
                      </div>

                      <Switch
                        id={switchId}
                        checked={isEnabled}
                        onCheckedChange={() => handleToggleField(field.key)}
                        aria-label={field.label}
                        className="shrink-0"
                      />
                    </div>
                  );
                })}
              </CardContent>

              <CardFooter className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <span className="text-sm text-muted-foreground">
                  {hasUnsavedChanges
                    ? "Ada perubahan yang belum disimpan."
                    : "Semua pengaturan privasi sudah tersimpan."}
                </span>
                <Button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full sm:w-auto font-semibold"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save />
                      Simpan Privasi
                    </>
                  )}
                </Button>
              </CardFooter>
            </form>
          </Card>

          {/* Riwayat Akses QR Minimal (Tanpa Border Card) */}
          <Card className="no-print lg:col-span-12 border-0 shadow-none gap-4">
            <CardHeader className="pb-0">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary shrink-0" />
                <CardTitle className="text-lg font-bold tracking-tight">
                  Riwayat Akses QR Minimal
                </CardTitle>
              </div>
              <CardDescription className="text-sm">
                Log hanya mencatat waktu dan status validitas akses tanpa alamat
                IP atau identitas pemindai.
              </CardDescription>
              <CardAction>
                <span className="text-xs font-mono tabular-nums text-muted-foreground">
                  20 terbaru
                </span>
              </CardAction>
            </CardHeader>

            <CardContent>
              {logs.length === 0 ? (
                <Empty className="border-0 bg-muted/40 py-8">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <History />
                    </EmptyMedia>
                    <EmptyTitle className="text-sm font-semibold">
                      Belum ada riwayat pemindaian QR Code.
                    </EmptyTitle>
                    <EmptyDescription className="text-xs">
                      Aktivitas pemindaian QR Code Anda akan muncul di sini.
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              ) : (
                <ul className="space-y-1">
                  {logs.map((log) => {
                    const isValid = log.event === "VALID_ACCESS";
                    return (
                      <li
                        key={log.id}
                        className="rounded-lg px-3 py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-2.5">
                          {isValid ? (
                            <Badge
                              variant="secondary"
                              className="bg-primary/10 text-primary border-transparent font-semibold"
                            >
                              <CheckCircle2 />
                              Akses Valid
                            </Badge>
                          ) : (
                            <Badge
                              variant="secondary"
                              className="bg-destructive/10 text-destructive border-transparent font-semibold"
                            >
                              <XCircle />
                              Ditolak (Dicabut / Non-aktif)
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs font-mono tabular-nums text-muted-foreground">
                          {formatLogDateTime(log.accessedAt)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
