export default function LandingWorkflowSection() {
    return (
        <section
            id="alur-kerja"
            aria-labelledby="heading-alur-kerja"
            className="mp-surface-raised min-h-dvh flex flex-col justify-center py-16 sm:py-24"
        >
            <div className="mx-auto w-full container px-4 sm:px-6">
                <h2
                    id="heading-alur-kerja"
                    className="text-3xl sm:text-4xl lg:text-[length:var(--font-size-lg)] font-bold tracking-tight leading-tight mb-10 sm:mb-12"
                >
                    Cara Kerja MediPass
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5">
                    {/* 01: Kartu Tinggi Kiri (5 cols) */}
                    <article className="md:col-span-5 relative overflow-hidden rounded-2xl border mp-border-tertiary bg-[var(--color-surface-muted)] p-7 sm:p-9 flex flex-col justify-between min-h-[250px] md:min-h-[400px] transition-[translate,box-shadow,border-color] duration-[var(--motion-duration-instant)] motion-safe:hover:-translate-y-1 hover:border-[var(--color-accent-medical)] hover:shadow-sm">
                        {/* Motif Pulse ECG Halus di Latar */}
                        <svg
                            viewBox="0 0 220 64"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            aria-hidden="true"
                            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-56 opacity-15 text-[var(--color-accent-medical)]"
                        >
                            <path
                                d="M0 36 H62 L76 12 L92 54 L108 22 L120 36 H220"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>

                        <div className="relative z-10 flex items-center justify-between">
                            <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--color-accent-medical)]">
                                01
                            </span>
                            <span
                                aria-hidden="true"
                                className="inline-flex size-8 items-center justify-center rounded-lg bg-[var(--color-surface-raised)] text-[var(--color-emergency-accent)]"
                            >
                                <svg viewBox="0 0 16 16" fill="none" className="size-4">
                                    <path
                                        d="M8 3v10M3 8h10"
                                        stroke="currentColor"
                                        strokeWidth="2.2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </span>
                        </div>

                        <div className="relative z-10 mt-10">
                            <h3 className="text-[length:var(--font-size-md)] sm:text-2xl font-bold leading-snug break-words">
                                Buat Akun &amp; Isi Data
                            </h3>
                            <p className="mt-3 text-sm sm:text-[length:var(--font-size-xs)] leading-relaxed opacity-80 break-words">
                                Masukkan data penting seperti golongan darah,
                                alergi, riwayat penyakit, obat rutin, dan nomor
                                keluarga yang bisa dihubungi.
                            </p>
                        </div>
                    </article>

                    {/* Kolom Kanan (7 cols): 02 Lebar Atas + 03 & 04 Split Bawah */}
                    <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
                        {/* 02: Kartu Lebar Atas — Nuansa Kartu Navy MediPass */}
                        <article className="sm:col-span-2 relative overflow-hidden rounded-2xl bg-[var(--color-surface-strong)] text-[var(--color-surface-muted)] p-7 sm:p-8 flex flex-col justify-between min-h-[190px] transition-[translate,box-shadow,border-color] duration-[var(--motion-duration-instant)] motion-safe:hover:-translate-y-1 hover:shadow-md">
                            {/* Watermark Tipis ala Kartu Navy MediPass */}
                            <span
                                aria-hidden="true"
                                className="pointer-events-none select-none absolute -right-3 -bottom-10 -translate-y-1/2 font-extrabold tracking-tighter text-5xl sm:text-6xl opacity-[0.07]"
                            >
                                MEDIPASS.
                            </span>

                            <div className="relative z-10">
                                <span className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-[var(--color-text-tertiary)]">
                                    02
                                </span>
                            </div>

                            <div className="relative z-10 mt-6 max-w-lg">
                                <h3 className="text-[length:var(--font-size-md)] sm:text-2xl font-bold leading-snug break-words">
                                    Pilih Info yang Boleh Tampil
                                </h3>
                                <p className="mt-2.5 text-sm sm:text-[length:var(--font-size-xs)] leading-relaxed text-[var(--color-text-tertiary)] break-words">
                                    Tentukan sendiri catatan mana yang boleh
                                    dilihat orang lain. Informasi yang tidak
                                    dipilih akan tetap tersembunyi.
                                </p>
                            </div>
                        </article>

                        {/* 03: Kartu Kiri Bawah */}
                        <article className="relative overflow-hidden rounded-2xl border mp-border-tertiary bg-[var(--color-surface-muted)] p-6 sm:p-7 flex flex-col justify-between min-h-[190px] transition-[translate,box-shadow,border-color] duration-[var(--motion-duration-instant)] motion-safe:hover:-translate-y-1 hover:border-[var(--color-accent-medical)] hover:shadow-sm">
                            {/* Aksen Sudut Kartu Saku Tipis */}
                            <svg
                                viewBox="0 0 36 36"
                                fill="none"
                                aria-hidden="true"
                                className="pointer-events-none absolute right-5 top-5 size-8 opacity-15 text-[var(--color-text-primary)]"
                            >
                                <rect
                                    x="5"
                                    y="5"
                                    width="26"
                                    height="26"
                                    rx="4"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                />
                                <rect
                                    x="11"
                                    y="11"
                                    width="14"
                                    height="14"
                                    rx="2"
                                    fill="currentColor"
                                />
                            </svg>

                            <span className="relative z-10 font-mono text-2xl font-bold tracking-tight tabular-nums text-[var(--color-accent-medical)]">
                                03
                            </span>

                            <div className="relative z-10 mt-6">
                                <h3 className="text-[length:var(--font-size-md)] font-bold leading-snug break-words">
                                    Simpan atau Cetak Kartu
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed opacity-80 break-words">
                                    Simpan gambar QR Code di ponsel Anda, atau
                                    cetak sebagai kartu saku untuk dimasukkan ke
                                    dalam dompet.
                                </p>
                            </div>
                        </article>

                        {/* 04: Kartu Kanan Bawah — Nuansa Deep Medical Teal */}
                        <article className="relative overflow-hidden rounded-2xl bg-[var(--color-accent-medical)] text-[var(--color-surface-muted)] p-6 sm:p-7 flex flex-col justify-between min-h-[190px] transition-[translate,box-shadow,border-color] duration-[var(--motion-duration-instant)] motion-safe:hover:-translate-y-1 hover:shadow-md">
                            {/* Aksen Bingkai Scan QR Halus */}
                            <svg
                                viewBox="0 0 40 40"
                                fill="none"
                                aria-hidden="true"
                                className="pointer-events-none absolute right-5 top-5 size-9 opacity-25 text-white"
                            >
                                <path
                                    d="M4 13V4h9M27 4h9v9M36 27v9h-9M13 36H4v-9"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>

                            <span className="relative z-10 font-mono text-2xl font-bold tracking-tight tabular-nums text-white/85">
                                04
                            </span>

                            <div className="relative z-10 mt-6">
                                <h3 className="text-[length:var(--font-size-md)] font-bold leading-snug break-words">
                                    Siap Dipindai Saat Darurat
                                </h3>
                                <p className="mt-2 text-sm leading-relaxed text-white/90 break-words">
                                    Dalam keadaan darurat, penolong cukup
                                    mengarahkan kamera ke QR Code tanpa perlu
                                    masuk akun.
                                </p>
                            </div>
                        </article>
                    </div>
                </div>
            </div>
        </section>
    );
}
