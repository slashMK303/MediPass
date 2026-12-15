"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ArrowRight } from "lucide-react";

const FAQ_ITEMS = [
    {
        id: "apa-itu-medipass",
        question: "Apa itu MediPass dan apakah layanan ini gratis?",
        answer: "MediPass adalah sistem informasi medis pribadi berbasis web untuk menyimpan ringkasan alergi, kondisi medis, obat rutin, dan kontak darurat yang dapat diakses cepat melalui QR Code. Pendaftaran dan penggunaan fitur utama MediPass sepenuhnya gratis.",
    },
    {
        id: "akses-tanpa-login",
        question:
            "Apakah penolong atau tenaga medis harus login untuk memindai QR saya?",
        answer: "Tidak perlu. Halaman darurat MediPass dirancang terbuka tanpa login saat QR Code dipindai, sehingga penolong atau tenaga medis dapat langsung melihat informasi penting Anda dalam kondisi darurat.",
    },
    {
        id: "kontrol-privasi",
        question:
            "Bagaimana jika saya tidak ingin semua data medis terlihat publik?",
        answer: "Anda memiliki kendali penuh. Saat pertama kali mendaftar, seluruh kolom informasi diatur non-aktif secara default. Melalui menu QR Saya, Anda bisa memilih kolom mana saja yang diizinkan tampil kolom yang tidak diaktifkan tidak akan dikirim oleh server ke halaman publik.",
    },
    {
        id: "rotasi-cabut-qr",
        question:
            "Bagaimana jika kartu QR saya hilang atau tautannya tersebar?",
        answer: "Anda dapat langsung menekan tombol Perbarui QR atau Nonaktifkan QR di menu QR Saya. Token lama seketika dicabut dan tidak dapat diakses lagi, serta Anda bisa membuat kode QR baru kapan saja.",
    },
    {
        id: "cetak-kartu",
        question: "Apakah saya bisa mencetak kartu QR MediPass untuk dompet?",
        answer: "Ya. Di menu QR Saya tersedia tombol Unduh PNG dan Cetak Kartu yang diformat khusus berukuran saku agar mudah dicetak, dilaminasi, atau disimpan di dompet.",
    },
    {
        id: "disclaimer-diagnosis",
        question:
            "Apakah MediPass merupakan rekam medis resmi rumah sakit atau alat diagnosis?",
        answer: "Bukan. MediPass adalah catatan informasi medis pribadi yang diisi secara mandiri sebagai rujukan cepat saat darurat. Aplikasi ini bukan alat diagnosis medis dan bukan pengganti konsultasi dokter maupun rekam medis resmi rumah sakit/klinik.",
    },
];

export default function LandingFaqSection() {
    const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

    function toggleItem(id) {
        setOpenId((prev) => (prev === id ? null : id));
    }

    return (
        <section
            id="faq"
            aria-labelledby="heading-faq"
            className="mp-surface-muted min-h-dvh flex flex-col justify-center py-14 sm:py-20"
        >
            <div className="mx-auto container px-4 sm:px-6">
                <div className="grid gap-10 lg:grid-cols-12 items-start">
                    {/* Kolom Kiri: Pengantar & CTA */}
                    <div className="lg:col-span-5">
                        <h2
                            id="heading-faq"
                            className="text-3xl sm:text-[length:var(--font-size-lg)] font-bold tracking-tight leading-tight"
                        >
                            Pertanyaan yang sering diajukan.
                        </h2>
                        <p className="mt-4 max-w-md text-[length:var(--font-size-sm)] leading-relaxed opacity-80">
                            Pahami bagaimana MediPass menjaga privasi data medis
                            Anda sekaligus memastikan akses cepat saat kondisi
                            darurat.
                        </p>

                        <div className="mt-7">
                            <Link
                                href="/register"
                                className="mp-btn-primary mp-focus-ring inline-flex items-center gap-2.5 px-6 py-3.5 text-[length:var(--font-size-xs)] font-bold"
                            >
                                Daftar Gratis Sekarang
                                <ArrowRight
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        </div>
                    </div>

                    {/* Kolom Kanan: Accordion Aksesibel */}
                    <div className="lg:col-span-7 border-t mp-border-tertiary">
                        {FAQ_ITEMS.map((item) => {
                            const isOpen = openId === item.id;
                            const buttonId = `faq-btn-${item.id}`;
                            const panelId = `faq-panel-${item.id}`;

                            return (
                                <div
                                    key={item.id}
                                    className="border-b mp-border-tertiary"
                                >
                                    <h3>
                                        <button
                                            id={buttonId}
                                            type="button"
                                            aria-expanded={isOpen}
                                            aria-controls={panelId}
                                            onClick={() => toggleItem(item.id)}
                                            className="mp-focus-ring w-full py-5 px-2 text-left flex items-center justify-between gap-4 transition-colors duration-[var(--motion-duration-instant)] hover:bg-[var(--color-surface-raised)] active:bg-[var(--color-surface-raised)]"
                                        >
                                            <span className="text-[length:var(--font-size-sm)] sm:text-[length:var(--font-size-md)] font-bold leading-snug break-words">
                                                {item.question}
                                            </span>
                                            <ChevronDown
                                                className={`h-5 w-5 shrink-0 transition-transform duration-[var(--motion-duration-instant)] ${
                                                    isOpen
                                                        ? "rotate-180"
                                                        : "rotate-0"
                                                }`}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </h3>

                                    <div
                                        id={panelId}
                                        role="region"
                                        aria-labelledby={buttonId}
                                        aria-hidden={!isOpen}
                                        inert={!isOpen || undefined}
                                        className={`grid transition-[grid-template-rows,opacity] duration-[var(--motion-duration-instant)] ease-out motion-reduce:transition-none ${
                                            isOpen
                                                ? "grid-rows-[1fr] opacity-100"
                                                : "grid-rows-[0fr] opacity-0"
                                        }`}
                                    >
                                        <div className="overflow-hidden">
                                            <p className="px-2 pb-5 text-[length:var(--font-size-xs)] sm:text-[length:var(--font-size-sm)] leading-relaxed opacity-85 break-words">
                                                {item.answer}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
