function StepOneSvg() {
    return (
        <svg
            viewBox="0 0 120 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-28 h-24"
            aria-hidden="true"
        >
            {/* Dokumen Medis */}
            <rect
                x="18"
                y="10"
                width="68"
                height="80"
                rx="6"
                fill="var(--color-surface-muted)"
                stroke="var(--color-surface-strong)"
                strokeWidth="2.5"
            />
            {/* Palang Medis Berdenyut */}
            <g className="mp-anim-pulse">
                <rect
                    x="28"
                    y="20"
                    width="18"
                    height="18"
                    rx="4"
                    fill="var(--color-emergency-accent)"
                />
                <rect
                    x="35"
                    y="23.5"
                    width="4"
                    height="11"
                    rx="0.8"
                    fill="var(--color-surface-muted)"
                />
                <rect
                    x="31.5"
                    y="27"
                    width="11"
                    height="4"
                    rx="0.8"
                    fill="var(--color-surface-muted)"
                />
            </g>
            {/* Garis Isian Medis Beranimasi */}
            <line
                x1="52"
                y1="26"
                x2="76"
                y2="26"
                stroke="var(--color-surface-strong)"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <line
                x1="52"
                y1="33"
                x2="70"
                y2="33"
                stroke="var(--color-text-tertiary)"
                strokeWidth="2.5"
                strokeLinecap="round"
            />
            <line
                x1="28"
                y1="52"
                x2="76"
                y2="52"
                stroke="var(--color-surface-strong)"
                strokeWidth="3"
                strokeLinecap="round"
                className="mp-anim-write"
            />
            <line
                x1="28"
                y1="64"
                x2="72"
                y2="64"
                stroke="var(--color-surface-strong)"
                strokeWidth="3"
                strokeLinecap="round"
                className="mp-anim-write-delay"
            />
            <line
                x1="28"
                y1="76"
                x2="62"
                y2="76"
                stroke="var(--color-text-tertiary)"
                strokeWidth="3"
                strokeLinecap="round"
            />
            {/* Badge Centang */}
            <circle cx="88" cy="72" r="14" fill="var(--color-accent-medical)" />
            <path
                d="M82 72 L86.5 76.5 L95 67.5"
                stroke="var(--color-surface-muted)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

function StepTwoSvg() {
    return (
        <svg
            viewBox="0 0 120 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-28 h-24"
            aria-hidden="true"
        >
            {/* Panel Privasi */}
            <rect
                x="10"
                y="16"
                width="54"
                height="68"
                rx="6"
                fill="var(--color-surface-muted)"
                stroke="var(--color-surface-strong)"
                strokeWidth="2.5"
            />
            {/* Toggle 1 (Aktif Animasi) */}
            <rect
                x="18"
                y="28"
                width="36"
                height="16"
                rx="8"
                fill="var(--color-accent-medical)"
            />
            <circle
                cx="26"
                cy="36"
                r="5.5"
                fill="var(--color-surface-muted)"
                className="mp-anim-toggle"
            />
            {/* Toggle 2 (Non-aktif) */}
            <rect
                x="18"
                y="54"
                width="36"
                height="16"
                rx="8"
                fill="var(--color-text-tertiary)"
            />
            <circle cx="26" cy="62" r="5.5" fill="var(--color-surface-muted)" />

            {/* Ikon QR Terbentuk */}
            <rect
                x="70"
                y="24"
                width="40"
                height="40"
                rx="5"
                fill="var(--color-surface-muted)"
                stroke="var(--color-surface-strong)"
                strokeWidth="2.5"
            />
            <g className="mp-anim-pulse">
                <rect
                    x="76"
                    y="30"
                    width="10"
                    height="10"
                    rx="1.5"
                    fill="var(--color-surface-strong)"
                />
                <rect
                    x="94"
                    y="30"
                    width="10"
                    height="10"
                    rx="1.5"
                    fill="var(--color-surface-strong)"
                />
                <rect
                    x="76"
                    y="48"
                    width="10"
                    height="10"
                    rx="1.5"
                    fill="var(--color-surface-strong)"
                />
                <rect
                    x="94"
                    y="48"
                    width="10"
                    height="10"
                    rx="1.5"
                    fill="var(--color-emergency-accent)"
                />
            </g>
        </svg>
    );
}

function StepThreeSvg() {
    return (
        <svg
            viewBox="0 0 120 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-28 h-24"
            aria-hidden="true"
        >
            {/* Slot / Dompet Cetak */}
            <rect
                x="16"
                y="12"
                width="88"
                height="28"
                rx="5"
                fill="var(--color-surface-strong)"
            />
            <line
                x1="28"
                y1="30"
                x2="92"
                y2="30"
                stroke="var(--color-text-tertiary)"
                strokeWidth="2.5"
                strokeLinecap="round"
            />

            {/* Kartu Darurat Keluar */}
            <g className="mp-anim-eject">
                <rect
                    x="26"
                    y="30"
                    width="68"
                    height="54"
                    rx="6"
                    fill="var(--color-surface-muted)"
                    stroke="var(--color-surface-strong)"
                    strokeWidth="2.5"
                />
                <rect
                    x="34"
                    y="40"
                    width="22"
                    height="22"
                    rx="3"
                    fill="var(--color-surface-strong)"
                />
                <rect
                    x="38"
                    y="44"
                    width="6"
                    height="6"
                    fill="var(--color-surface-muted)"
                />
                <rect
                    x="64"
                    y="42"
                    width="22"
                    height="5"
                    rx="2"
                    fill="var(--color-emergency-accent)"
                />
                <rect
                    x="64"
                    y="52"
                    width="20"
                    height="4"
                    rx="2"
                    fill="var(--color-text-tertiary)"
                />
                <rect
                    x="34"
                    y="70"
                    width="52"
                    height="4"
                    rx="2"
                    fill="var(--color-surface-strong)"
                />
            </g>
        </svg>
    );
}

function StepFourSvg() {
    return (
        <svg
            viewBox="0 0 120 100"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-28 h-24"
            aria-hidden="true"
        >
            {/* Bingkai Scanner Kamera */}
            <path
                d="M24 32 V20 H36 M84 20 H96 V32 M96 68 V80 H84 M36 80 H24 V68"
                stroke="var(--color-surface-strong)"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
            {/* QR di Tengah */}
            <rect
                x="38"
                y="30"
                width="16"
                height="16"
                rx="2"
                fill="var(--color-surface-strong)"
            />
            <rect
                x="66"
                y="30"
                width="16"
                height="16"
                rx="2"
                fill="var(--color-surface-strong)"
            />
            <rect
                x="38"
                y="54"
                width="16"
                height="16"
                rx="2"
                fill="var(--color-surface-strong)"
            />
            <rect
                x="66"
                y="54"
                width="16"
                height="16"
                rx="2"
                fill="var(--color-surface-strong)"
            />
            <rect
                x="57"
                y="46"
                width="6"
                height="8"
                rx="1"
                fill="var(--color-surface-strong)"
            />

            {/* Garis Scan Laser */}
            <line
                x1="28"
                y1="26"
                x2="92"
                y2="26"
                stroke="var(--color-emergency-accent)"
                strokeWidth="3"
                strokeLinecap="round"
                className="mp-anim-scan-sm"
            />
        </svg>
    );
}

const WORKFLOW_STEPS = [
    {
        number: "01",
        title: "Daftar & Isi Profil Medis",
        description:
            "Buat akun gratis lalu catat golongan darah, alergi, riwayat kondisi medis, obat rutin, serta kontak darurat keluarga.",
        renderSvg: () => <StepOneSvg />,
    },
    {
        number: "02",
        title: "Atur Privasi & Buat QR",
        description:
            "Pilih sendiri kolom mana yang boleh tampil saat dipindai. Semua kolom non-aktif secara default hingga Anda menyetujuinya.",
        renderSvg: () => <StepTwoSvg />,
    },
    {
        number: "03",
        title: "Unduh atau Cetak Kartu",
        description:
            "Unduh gambar QR Code resolusi tajam atau cetak kartu saku MediPass untuk disimpan di dompet maupun casing ponsel.",
        renderSvg: () => <StepThreeSvg />,
    },
    {
        number: "04",
        title: "Pindai Tanpa Login",
        description:
            "Saat situasi darurat, penolong cukup memindai QR Code Anda untuk melihat data krusial secara instan tanpa perlu membuat akun.",
        renderSvg: () => <StepFourSvg />,
    },
];

export default function LandingWorkflowSection() {
    return (
        <section
            id="alur-kerja"
            aria-labelledby="heading-alur-kerja"
            className="mp-surface-raised border-y mp-border-tertiary min-h-dvh flex flex-col justify-center py-14 sm:py-20"
        >
            <div className="mx-auto container px-4 sm:px-6">
                <div className="max-w-3xl">
                    <p className="text-[length:var(--font-size-xs)] font-bold uppercase tracking-widest text-[var(--color-accent-medical)]">
                        Alur Kerja Sistem
                    </p>
                    <h2
                        id="heading-alur-kerja"
                        className="mt-2 text-3xl sm:text-[length:var(--font-size-lg)] font-bold tracking-tight leading-tight"
                    >
                        Dari catatan medis pribadi hingga akses darurat dalam
                        empat langkah.
                    </h2>
                    <p className="mt-3 text-[length:var(--font-size-sm)] leading-relaxed opacity-80">
                        Dirancang agar informasi penting tersedia dalam hitungan
                        detik saat dibutuhkan, tetap dengan kendali penuh di
                        tangan Anda.
                    </p>
                </div>

                <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {WORKFLOW_STEPS.map((step) => (
                        <article
                            key={step.number}
                            className="mp-surface-muted border mp-border-tertiary rounded-[var(--radius-sm)] p-6 flex flex-col justify-between transition-colors duration-[var(--motion-duration-instant)] hover:border-[var(--color-text-primary)]"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-5">
                                    <span className="bg-[var(--color-accent-medical)] text-white px-2.5 py-1 rounded-[var(--radius-xs)] text-xs font-bold tracking-wider">
                                        LANGKAH {step.number}
                                    </span>
                                </div>

                                <div className="mp-surface-raised rounded-[var(--radius-sm)] p-4 flex items-center justify-center mb-6 border mp-border-tertiary">
                                    {step.renderSvg()}
                                </div>

                                <h3 className="text-[length:var(--font-size-md)] font-bold leading-snug">
                                    {step.title}
                                </h3>
                                <p className="mt-2.5 text-[length:var(--font-size-xs)] leading-relaxed opacity-80">
                                    {step.description}
                                </p>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
