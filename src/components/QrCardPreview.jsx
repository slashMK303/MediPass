"use client";

import { useEffect, useState } from "react";
import {
  QrCode,
  Download,
  Printer,
  ExternalLink,
  Copy,
  Check,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  Droplets,
  RefreshCw,
  Ban,
  Loader2,
  X,
} from "lucide-react";

function formatDateTime(iso) {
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

export default function QrCardPreview({
  qr,
  profileSummary,
  enabledCount,
  onCopyError,
  onRotate,
  onRevoke,
  busyAction = null,
}) {
  const [copied, setCopied] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // 'rotate' | 'revoke' | null

  // Tutup modal konfirmasi & reset badge salin saat berpindah halaman (Activity cache)
  useEffect(() => {
    return () => {
      setConfirmAction(null);
      setCopied(false);
    };
  }, []);

  function handleDownloadPng() {
    if (!qr?.qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qr.qrDataUrl;
    link.download = "medipass-qr-darurat.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  function handlePrintCard() {
    window.print();
  }

  async function handleCopyUrl() {
    if (!qr?.publicUrl) return;
    try {
      await navigator.clipboard.writeText(qr.publicUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      if (onCopyError) {
        onCopyError("Gagal menyalin tautan QR ke clipboard.");
      }
    }
  }

  async function handleConfirmProceed() {
    if (confirmAction === "rotate" && onRotate) {
      await onRotate();
    } else if (confirmAction === "revoke" && onRevoke) {
      await onRevoke();
    }
    setConfirmAction(null);
  }

  const displayName = profileSummary?.fullName || "Pemilik Kartu MediPass";
  const bloodType = profileSummary?.bloodType || null;
  const isBusy = Boolean(busyAction);

  return (
    <div className="flex-1 flex flex-col">
      {/* Kartu QR Siap Cetak */}
      <div className="print-card rounded-2xl border-2 border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-rose-700 text-white px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span className="text-xs font-extrabold uppercase tracking-wider">
              Kartu Darurat MediPass
            </span>
          </div>
          {bloodType && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold">
              <Droplets className="h-3 w-3" />
              {bloodType}
            </span>
          )}
        </div>

        <div className="p-5 flex flex-col items-center text-center">
          <div className="rounded-xl border border-slate-200 bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qr.qrDataUrl}
              alt="QR Code Darurat MediPass"
              width={216}
              height={216}
              className="h-52 w-52 object-contain"
            />
          </div>

          <p className="mt-3 text-sm font-bold text-slate-900">{displayName}</p>
          <p className="mt-1 text-[11px] font-medium text-slate-600 max-w-xs leading-snug">
            Pindai QR Code ini untuk melihat informasi medis darurat pemilik kartu.
          </p>
        </div>
      </div>

      {/* Info status & aksi non-cetak */}
      <div className="no-print mt-4 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 px-1">
          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            QR Aktif
          </span>
          <span>Dibuat: {formatDateTime(qr.createdAt)}</span>
        </div>

        {enabledCount === 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-left text-xs text-amber-800 flex items-start gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
            <span>
              Belum ada kolom informasi yang diaktifkan. Aktifkan minimal satu
              kolom di panel privasi agar data darurat tampil saat dipindai.
            </span>
          </div>
        )}

        {/* Tombol Unduh & Cetak */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            <Download className="h-4 w-4" />
            Unduh PNG
          </button>
          <button
            type="button"
            onClick={handlePrintCard}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
          >
            <Printer className="h-4 w-4" />
            Cetak Kartu
          </button>
        </div>

        {/* Tombol Pratinjau & Salin */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <a
            href={qr.publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-3.5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <ExternalLink className="h-4 w-4" />
            Pratinjau Publik
          </a>
          <button
            type="button"
            onClick={handleCopyUrl}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 transition-colors"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                Tersalin
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Salin Tautan
              </>
            )}
          </button>
        </div>

        {/* Kontrol Keamanan: Rotasi & Nonaktifkan QR (FR-10) */}
        <div className="pt-3 mt-1 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setConfirmAction("rotate")}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-60 transition-colors"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Rotasi QR
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction("revoke")}
            disabled={isBusy}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-60 transition-colors"
          >
            <Ban className="h-3.5 w-3.5" />
            Nonaktifkan QR
          </button>
        </div>

        <p className="text-[11px] text-slate-500 text-center leading-relaxed pt-1">
          <QrCode className="inline h-3 w-3 mr-1 -mt-0.5" />
          URL QR hanya berisi token acak 192-bit tanpa data medis langsung.
        </p>
      </div>

      {/* Modal Konfirmasi Rotasi / Nonaktifkan QR */}
      {confirmAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-confirm-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl shrink-0 ${
                    confirmAction === "revoke"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {confirmAction === "revoke" ? (
                    <Ban className="h-5 w-5" />
                  ) : (
                    <RefreshCw className="h-5 w-5" />
                  )}
                </span>
                <h3
                  id="qr-confirm-title"
                  className="text-base font-bold text-slate-900"
                >
                  {confirmAction === "revoke"
                    ? "Nonaktifkan QR Code Aktif?"
                    : "Rotasi QR Code Darurat?"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => !isBusy && setConfirmAction(null)}
                disabled={isBusy}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
                aria-label="Tutup dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              {confirmAction === "revoke"
                ? "QR Code yang aktif saat ini akan langsung dicabut dan tidak dapat diakses lagi oleh siapa pun. Anda tetap dapat membuat QR baru kapan saja."
                : "Token QR lama akan langsung dinonaktifkan dan diganti dengan QR Code baru. Kartu QR lama yang sudah tercetak atau dibagikan tidak akan berlaku lagi."}
            </p>

            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                disabled={isBusy}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmProceed}
                disabled={isBusy}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 transition-colors ${
                  confirmAction === "revoke"
                    ? "bg-rose-600 hover:bg-rose-700"
                    : "bg-amber-600 hover:bg-amber-700"
                }`}
              >
                {isBusy && <Loader2 className="h-4 w-4 animate-spin" />}
                {confirmAction === "revoke"
                  ? "Ya, Nonaktifkan"
                  : "Ya, Rotasi QR"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
