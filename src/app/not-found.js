import Link from "next/link";
import { FileQuestion, ArrowLeft, LogIn } from "lucide-react";
import MediPassLogo from "@/components/MediPassLogo";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-12 flex items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-xs">
        <div className="mb-5 flex items-center justify-center gap-2.5">
          <MediPassLogo className="h-7 w-auto" />
          <span className="text-base font-bold tracking-tight text-slate-900">
            MediPass
          </span>
        </div>
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 mb-4">
          <FileQuestion className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
          404 — Halaman Tidak Ditemukan
        </p>
        <h1 className="mt-1.5 text-xl font-bold text-slate-900">
          Halaman yang Anda cari tidak tersedia
        </h1>
        <p className="mt-2 text-sm text-slate-600 leading-relaxed">
          Periksa kembali tautan yang Anda buka atau kembali ke halaman utama MediPass.
        </p>

        <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Beranda
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <LogIn className="h-4 w-4" />
            Masuk Akun
          </Link>
        </div>
      </div>
    </div>
  );
}
