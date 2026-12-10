"use client";

import { useEffect, useMemo, useState } from "react";
import {
  QrCode,
  ShieldCheck,
  Save,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  History,
  XCircle,
} from "lucide-react";
import QrCardPreview from "@/components/QrCardPreview";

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
      {/* Header */}
      <div className="no-print flex items-center gap-3">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
          <QrCode className="h-5 w-5" />
        </span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">QR Darurat Saya</h1>
          <p className="text-sm text-slate-600">
            Atur informasi apa saja yang boleh tampil saat QR dipindai, lalu unduh atau cetak kartu darurat Anda.
          </p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div
          role="alert"
          className="no-print flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="no-print flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin" />
          Memuat pengaturan dan status QR...
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Kolom Kiri: Kartu QR & Aksi Unduh/Cetak */}
          <section className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-col">
            <div className="no-print flex items-center justify-between gap-2 mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Kartu QR Darurat
              </h2>
              {!qr && (
                <span className="inline-flex items-center rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                  Belum Dibuat
                </span>
              )}
            </div>

            {qr ? (
              <QrCardPreview
                qr={qr}
                profileSummary={profileSummary}
                enabledCount={enabledCount}
                onCopyError={(msg) => setError(msg)}
                onRotate={() => handleQrSecurityAction("rotate")}
                onRevoke={() => handleQrSecurityAction("revoke")}
                busyAction={busyQrAction}
              />
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-4">
                  <QrCode className="h-8 w-8" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">
                  Belum Ada QR Darurat Aktif
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 max-w-xs leading-relaxed">
                  Buat QR Code acak unik Anda untuk dibagikan atau dicetak sebagai kartu darurat.
                </p>
                <button
                  type="button"
                  onClick={handleGenerateQr}
                  disabled={generatingQr}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 transition-colors"
                >
                  {generatingQr ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Membuat QR...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      Buat QR Darurat
                    </>
                  )}
                </button>
              </div>
            )}
          </section>

          {/* Kolom Kanan: Pengaturan Privasi Field */}
          <section className="no-print lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-teal-700" />
                <h2 className="text-base font-semibold text-slate-900">
                  Pengaturan Privasi Tampilan QR
                </h2>
              </div>
              <span className="text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 rounded-full px-2.5 py-0.5">
                {enabledCount} / {fields.length} aktif
              </span>
            </div>
            <p className="text-sm text-slate-600 mb-5">
              Hanya informasi yang Anda aktifkan di bawah ini yang dikirim oleh server ke halaman publik QR. Kolom non-aktif disembunyikan sepenuhnya.
            </p>

            <form onSubmit={handleSaveSettings} className="space-y-3">
              {fields.map((field) => {
                const isEnabled = Boolean(settings[field.key]);
                return (
                  <label
                    key={field.key}
                    className={`flex items-start justify-between gap-4 rounded-xl border p-4 cursor-pointer transition-colors ${
                      isEnabled
                        ? "border-teal-300 bg-teal-50/40"
                        : "border-slate-200 bg-white hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={() => handleToggleField(field.key)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-600"
                      />
                      <div>
                        <span className="block text-sm font-semibold text-slate-900">
                          {field.label}
                        </span>
                        <span className="block text-xs text-slate-600 mt-0.5">
                          {field.description}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium shrink-0 ${
                        isEnabled
                          ? "bg-teal-100 text-teal-800"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {isEnabled ? (
                        <>
                          <Eye className="h-3 w-3" />
                          Tampil
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" />
                          Tersembunyi
                        </>
                      )}
                    </span>
                  </label>
                );
              })}

              <div className="pt-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <span className="text-xs text-slate-500">
                  {hasUnsavedChanges
                    ? "Ada perubahan yang belum disimpan."
                    : "Semua pengaturan privasi sudah tersimpan."}
                </span>
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-60 transition-colors"
                >
                  {savingSettings ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Simpan Privasi
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>

          {/* Riwayat Akses QR Minimal (FR-12) */}
          <section className="no-print lg:col-span-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-teal-700" />
                <h2 className="text-base font-semibold text-slate-900">
                  Riwayat Akses QR Minimal
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                20 aktivitas pemindaian terbaru
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Demi privasi, log hanya mencatat waktu dan status validitas akses tanpa menyimpan alamat IP atau identitas pemindai.
            </p>

            {logs.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
                Belum ada riwayat pemindaian QR Code.
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {logs.map((log) => {
                  const isValid = log.event === "VALID_ACCESS";
                  return (
                    <li
                      key={log.id}
                      className="py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                    >
                      <div className="flex items-center gap-2.5">
                        {isValid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Akses Valid
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                            <XCircle className="h-3.5 w-3.5" />
                            Ditolak (Dicabut / Non-aktif)
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-medium text-slate-600">
                        {formatLogDateTime(log.accessedAt)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
