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
    RefreshCw,
    Ban,
    Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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
    showFullName = true,
    showEmergencyContact = true,
    onCopyError,
    onRotate,
    onRevoke,
    busyAction = null,
}) {
    const [copied, setCopied] = useState(false);
    const [confirmAction, setConfirmAction] = useState(null); // 'rotate' | 'revoke' | null

    // Tutup dialog konfirmasi & reset badge salin saat berpindah halaman (Activity cache)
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

    async function handleConfirmProceed(event) {
        event.preventDefault();
        if (confirmAction === "rotate" && onRotate) {
            await onRotate();
        } else if (confirmAction === "revoke" && onRevoke) {
            await onRevoke();
        }
        setConfirmAction(null);
    }

    const displayName = profileSummary?.fullName || "Pemilik Kartu MediPass";
    const primaryContactPhone = profileSummary?.primaryContactPhone || null;
    const isBusy = Boolean(busyAction);

    return (
        <div className="flex-1 flex flex-col">
            {/* Kartu QR Siap Cetak — Menggunakan Template card-background.png & Tata Letak hero-hand-card.png */}
            <div className="print-card relative mx-auto w-full max-w-[310px] aspect-[2/3] overflow-hidden rounded-md bg-[#0b162c] text-white select-none">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src="/images/background/card-background.png"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />

                <div className="relative z-10 flex h-full flex-col justify-between py-10 pr-5 pl-[34%]">
                    {/* Atas: Ikon Palang Medis Merah + KARTU DARURAT */}
                    <div className="flex items-center gap-2">
                        <svg
                            className="h-12 w-12 shrink-0"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="2"
                            strokeLinejoin="round"
                            aria-hidden="true"
                        >
                            <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3z" />
                        </svg>
                        <span className="text-sm sm:text-[15px] font-extrabold uppercase tracking-tight text-white">
                            KARTU DARURAT
                        </span>
                    </div>

                    {/* Tengah: Kotak QR Putih Tajam + Keterangan Mikro */}
                    <div className="flex-1 flex flex-col items-start justify-center py-3">
                        <div className="w-full max-w-[170px] aspect-square bg-white flex items-center justify-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={qr.qrDataUrl}
                                alt="QR Code Darurat MediPass"
                                width={216}
                                height={216}
                                className="h-full w-full object-contain"
                            />
                        </div>
                        <p className="mt-2.5 text-center text-[6.5px] font-bold uppercase tracking-[0.04em] text-slate-300 whitespace-nowrap">
                            PINDAI DALAM DARURAT • SCAN FOR EMERGENCY
                        </p>
                    </div>

                    {/* Bawah: NAMA / NAME & KONTAK DARURAT / ICE (tampil hanya bila aktif & sudah disimpan) */}
                    {(showFullName || showEmergencyContact) && (
                        <div className="space-y-2.5 text-left">
                            {showFullName && (
                                <div>
                                    <p className="text-md font-normal uppercase tracking-wider text-sky-400/50">
                                        NAMA / NAME
                                    </p>
                                    <p className="text-xl font-bold uppercase tracking-tight text-white leading-tight break-words">
                                        {displayName}
                                    </p>
                                </div>
                            )}
                            {showEmergencyContact && (
                                <div>
                                    <p className="text-md font-normal uppercase tracking-wider text-sky-400/50">
                                        KONTAK DARURAT / ICE
                                    </p>
                                    <p className="text-xl font-bold tracking-wide text-white tabular-nums leading-tight break-words">
                                        {primaryContactPhone || "Belum diatur"}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Info status & aksi non-cetak */}
            <div className="no-print mt-5 space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                    <Badge
                        variant="secondary"
                        className="bg-primary/10 text-primary border-transparent font-semibold"
                    >
                        <CheckCircle2 className="h-3 w-3" />
                        QR Aktif
                    </Badge>
                    <span className="font-mono tabular-nums">
                        {formatDateTime(qr.createdAt)}
                    </span>
                </div>

                {enabledCount === 0 && (
                    <Alert className="border-0 bg-amber-50 text-amber-900">
                        <AlertTriangle className="h-4 w-4 text-amber-700" />
                        <AlertDescription className="text-xs text-amber-800">
                            Belum ada kolom aktif. Aktifkan minimal satu kolom
                            privasi agar data tampil saat QR dipindai.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Tombol Utama & Sekunder tanpa border */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Button
                        type="button"
                        onClick={handleDownloadPng}
                        disabled={isBusy}
                        className="bg-[var(--color-surface-strong)] text-white hover:bg-[var(--color-surface-strong)]/90 font-semibold"
                    >
                        <Download />
                        Unduh PNG
                    </Button>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handlePrintCard}
                        disabled={isBusy}
                        className="font-semibold"
                    >
                        <Printer />
                        Cetak Kartu
                    </Button>
                    <Button asChild className="font-semibold">
                        <a
                            href={qr.publicUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <ExternalLink />
                            Pratinjau Publik
                        </a>
                    </Button>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleCopyUrl}
                        disabled={isBusy}
                        className="font-semibold"
                    >
                        {copied ? (
                            <>
                                <Check className="text-primary" />
                                Tersalin
                            </>
                        ) : (
                            <>
                                <Copy />
                                Salin Tautan
                            </>
                        )}
                    </Button>
                </div>

                {/* Kontrol Keamanan Ringkas tanpa garis pemisah */}
                <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setConfirmAction("rotate")}
                        disabled={isBusy}
                        className="font-semibold"
                    >
                        <RefreshCw />
                        Rotasi QR
                    </Button>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setConfirmAction("revoke")}
                        disabled={isBusy}
                        className="bg-destructive/10 text-destructive hover:bg-destructive/15 hover:text-destructive font-semibold"
                    >
                        <Ban />
                        Nonaktifkan QR
                    </Button>
                </div>

                <p className="text-[11px] text-muted-foreground text-center leading-relaxed pt-0.5">
                    <QrCode className="inline h-3 w-3 mr-1 -mt-0.5" />
                    Token acak 192-bit tanpa data medis di dalam URL.
                </p>
            </div>

            {/* Dialog Konfirmasi shadcn AlertDialog */}
            <AlertDialog
                open={Boolean(confirmAction)}
                onOpenChange={(open) => {
                    if (!open && !isBusy) {
                        setConfirmAction(null);
                    }
                }}
            >
                <AlertDialogContent className="no-print">
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            {confirmAction === "revoke"
                                ? "Nonaktifkan QR Code Aktif?"
                                : "Rotasi QR Code Darurat?"}
                        </AlertDialogTitle>
                        <AlertDialogDescription>
                            {confirmAction === "revoke"
                                ? "QR Code yang aktif saat ini akan langsung dicabut dan tidak dapat diakses lagi oleh siapa pun. Anda tetap dapat membuat QR baru kapan saja."
                                : "Token QR lama akan langsung dinonaktifkan dan diganti dengan QR Code baru. Kartu QR lama yang sudah tercetak atau dibagikan tidak akan berlaku lagi."}
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isBusy}>
                            Batal
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleConfirmProceed}
                            disabled={isBusy}
                            variant={
                                confirmAction === "revoke"
                                    ? "destructive"
                                    : "default"
                            }
                        >
                            {isBusy && <Loader2 className="animate-spin" />}
                            {confirmAction === "revoke"
                                ? "Ya, Nonaktifkan"
                                : "Ya, Rotasi QR"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
