const QR_MATRIX = [
  "11111110101101111111",
  "10000010010101000001",
  "10111010111001011101",
  "10111010001101011101",
  "10111010101001011101",
  "10000010110101000001",
  "11111110101011111111",
  "00000000110100000000",
  "10110111001011011010",
  "01011001110100101101",
  "11001110101110110011",
  "00110011010001001100",
  "00000000110110101110",
  "11111110101001010101",
  "10000010011101101011",
  "10111010100100011100",
  "10111010111011010011",
  "10111010010110101101",
  "10000010101100110010",
  "11111110110011011011",
];

export default function LandingHeroCard() {
  return (
    <div
      className="relative mx-auto w-full max-w-[260px] sm:max-w-[320px] lg:max-w-[370px] xl:max-w-[400px] select-none pointer-events-none"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 400 470"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="block w-full h-auto drop-shadow-[0_24px_38px_rgba(0,0,0,0.22)]"
      >
        <defs>
          <linearGradient id="mpHandBase" x1="140" y1="260" x2="275" y2="470" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--color-hand-light)" />
            <stop offset="0.55" stopColor="var(--color-hand-base)" />
            <stop offset="1" stopColor="var(--color-hand-shadow)" />
          </linearGradient>
          <linearGradient id="mpThumbGrad" x1="185" y1="240" x2="255" y2="440" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="var(--color-hand-light)" />
            <stop offset="0.7" stopColor="var(--color-hand-base)" />
            <stop offset="1" stopColor="var(--color-hand-shadow)" />
          </linearGradient>
          <linearGradient id="mpScanBeam" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--color-emergency-accent)" stopOpacity="0" />
            <stop offset="0.5" stopColor="var(--color-emergency-accent)" stopOpacity="0.95" />
            <stop offset="1" stopColor="var(--color-emergency-accent)" stopOpacity="0" />
          </linearGradient>
          <clipPath id="mpQrAreaClip">
            <rect x="132" y="128" width="136" height="136" rx="6" />
          </clipPath>
        </defs>

        {/* Jari penopang di belakang kartu (sisi tengah & kanan) */}
        <path
          d="M158 312 C154 274, 168 258, 186 258 C202 258, 212 276, 210 318 Z"
          fill="var(--color-hand-shadow)"
        />
        <path
          d="M254 318 C258 290, 276 286, 286 300 C295 314, 290 356, 278 386 Z"
          fill="var(--color-hand-shadow)"
        />

        {/* Kartu QR Darurat MediPass */}
        <g className="mp-anim-float">
          {/* Bayangan halus kartu */}
          <rect
            x="92"
            y="24"
            width="216"
            height="304"
            rx="18"
            fill="var(--color-surface-strong)"
            opacity="0.12"
          />

          {/* Badan Kartu */}
          <rect
            x="92"
            y="18"
            width="216"
            height="304"
            rx="18"
            fill="var(--color-surface-muted)"
            stroke="var(--color-surface-strong)"
            strokeWidth="3.5"
          />

          {/* Header Gelap Kartu */}
          <path
            d="M92 36 C92 26.0589 100.059 18 110 18 H290 C299.941 18 308 26.0589 308 36 V80 H92 V36 Z"
            fill="var(--color-surface-strong)"
          />

          {/* Tanda Palang Medis */}
          <rect x="110" y="36" width="26" height="26" rx="5" fill="var(--color-emergency-accent)" />
          <rect x="120.5" y="41.5" width="5" height="15" rx="1" fill="var(--color-surface-muted)" />
          <rect x="115.5" y="46.5" width="15" height="5" rx="1" fill="var(--color-surface-muted)" />

          {/* Judul Kartu */}
          <text
            x="144"
            y="47"
            fill="var(--color-surface-muted)"
            fontSize="11"
            fontWeight="800"
            letterSpacing="1.2"
          >
            MEDIPASS
          </text>
          <text
            x="144"
            y="60"
            fill="var(--color-text-tertiary)"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="0.8"
          >
            KARTU DARURAT
          </text>

          {/* Badge Golongan Darah */}
          <rect x="256" y="36" width="36" height="26" rx="6" fill="var(--color-surface-muted)" />
          <text
            x="274"
            y="53"
            textAnchor="middle"
            fill="var(--color-emergency-accent)"
            fontSize="13"
            fontWeight="800"
          >
            O+
          </text>

          {/* Bingkai QR Code */}
          <rect
            x="124"
            y="100"
            width="152"
            height="156"
            rx="10"
            fill="var(--color-surface-raised)"
            stroke="var(--color-text-tertiary)"
            strokeWidth="1.5"
          />

          {/* QR Code Matrix */}
          <g transform="translate(140, 114)">
            {QR_MATRIX.map((row, rIdx) =>
              row.split("").map((cell, cIdx) =>
                cell === "1" ? (
                  <rect
                    key={`${rIdx}-${cIdx}`}
                    x={cIdx * 6}
                    y={rIdx * 6}
                    width="5.6"
                    height="5.6"
                    rx="0.8"
                    fill="var(--color-surface-strong)"
                  />
                ) : null
              )
            )}
          </g>

          {/* Garis Scan Laser Beranimasi */}
          <g clipPath="url(#mpQrAreaClip)">
            <g className="mp-anim-scan">
              <rect x="132" y="114" width="136" height="14" fill="url(#mpScanBeam)" />
              <line
                x1="132"
                y1="121"
                x2="268"
                y2="121"
                stroke="var(--color-emergency-accent)"
                strokeWidth="2"
              />
            </g>
          </g>

          {/* Teks Identitas Kartu */}
          <text
            x="200"
            y="278"
            textAnchor="middle"
            fill="var(--color-text-primary)"
            fontSize="12"
            fontWeight="800"
            letterSpacing="1"
          >
            RAKA PRATAMA
          </text>
          <text
            x="200"
            y="294"
            textAnchor="middle"
            fill="var(--color-text-primary)"
            opacity="0.65"
            fontSize="8.5"
            fontWeight="600"
            letterSpacing="0.9"
          >
            PINDAI SAAT DARURAT • TANPA LOGIN
          </text>
        </g>

        {/* Telapak & Pergelangan Tangan di Depan Bawah */}
        <path
          d="M126 470 L142 365 C145 344, 152 328, 166 322 L198 318 L256 322 C276 326, 286 348, 282 378 L272 470 Z"
          fill="url(#mpHandBase)"
        />

        {/* Lipatan Jari Kiri Menopang Kartu */}
        <path
          d="M140 356 C130 330, 144 308, 164 316 C176 322, 178 344, 170 366 Z"
          fill="var(--color-hand-base)"
        />

        {/* Ibu Jari di Depan Tepi Bawah Kartu (Focal Overlap ala Referensi) */}
        <path
          d="M188 386 C178 342, 184 282, 198 258 C210 240, 232 242, 240 264 C248 288, 248 344, 244 398 C242 422, 214 426, 188 386 Z"
          fill="url(#mpThumbGrad)"
        />
        {/* Kuku Ibu Jari */}
        <path
          d="M202 266 C206 254, 224 254, 228 268 C230 278, 226 286, 215 286 C204 286, 200 276, 202 266 Z"
          fill="var(--color-hand-nail)"
          opacity="0.9"
        />
        {/* Lipatan Ruas Ibu Jari */}
        <path
          d="M196 318 Q214 312 232 318"
          stroke="var(--color-hand-shadow)"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}
