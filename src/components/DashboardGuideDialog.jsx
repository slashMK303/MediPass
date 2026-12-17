"use client";

import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const GUIDE_STEPS = [
  {
    number: "01",
    title: "Lengkapi Profil & Golongan Darah",
    description:
      "Buka menu Profil untuk mengisi nama lengkap, golongan darah, dan tanggal lahir sebagai identitas dasar bagi penolong.",
    priority: false,
  },
  {
    number: "02",
    title: "Catat Alergi, Kondisi, Obat & Kontak Darurat",
    description:
      "Masuk ke menu Medis & Kontak. Dahulukan alergi obat atau makanan berat serta minimal satu nomor keluarga yang aktif.",
    priority: false,
  },
  {
    number: "03",
    title: "Atur Privasi & Cetak Kartu QR",
    description:
      "Di menu QR Saya, aktifkan kolom yang boleh tampil saat dipindai tanpa login, lalu pilih Unduh PNG atau Cetak Kartu.",
    priority: false,
  },
  {
    number: "04",
    title: "Uji Pindai & Perbarui QR Jika Kartu Hilang",
    description:
      "Buka Pratinjau Publik untuk mengecek tampilan kartu darurat Anda. Bila kartu hilang, klik Perbarui QR atau Nonaktifkan QR agar tautan lama tidak lagi berlaku.",
    priority: true,
  },
];

export default function DashboardGuideDialog({ variant = "sidebar" }) {
  const renderTrigger = () => {
    if (variant === "header") {
      return (
        <Button
          type="button"
          className="min-h-11 bg-primary text-primary-foreground hover:bg-[var(--color-accent-medical-hover)] font-semibold shadow-xs"
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span>Panduan Penggunaan</span>
        </Button>
      );
    }

    if (variant === "mobile") {
      return (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="min-h-11 text-primary hover:bg-primary/10 hover:text-primary font-semibold px-2.5"
        >
          <HelpCircle className="h-4 w-4 shrink-0" />
          <span>Panduan</span>
        </Button>
      );
    }

    return (
      <Button
        type="button"
        variant="ghost"
        className="w-full min-h-11 justify-start gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-primary bg-primary/10 hover:bg-primary/15 hover:text-primary"
      >
        <HelpCircle className="h-4 w-4 shrink-0" />
        <span>Panduan Penggunaan</span>
      </Button>
    );
  };

  return (
    <Dialog>
      <DialogTrigger asChild>{renderTrigger()}</DialogTrigger>

      <DialogContent className="border-0 sm:max-w-xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-lg sm:text-xl font-bold tracking-tight">
            Panduan Penggunaan MediPass
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-muted-foreground">
            Ikuti empat langkah berikut untuk menyiapkan kartu medis darurat
            Anda hingga siap dicetak.
          </DialogDescription>
        </DialogHeader>

        <ol className="divide-y divide-border/60 border-y border-border/60">
          {GUIDE_STEPS.map((step) => (
            <li key={step.number} className="py-4 flex items-start gap-3.5">
              <span
                className={`font-mono text-sm font-bold tabular-nums shrink-0 mt-0.5 ${
                  step.priority ? "text-destructive" : "text-primary"
                }`}
              >
                {step.number}
              </span>
              <div className="space-y-1 min-w-0">
                <p className="text-sm font-bold text-foreground">
                  {step.title}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {step.description}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" className="min-h-11 font-semibold">
              Saya Mengerti
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
