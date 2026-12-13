# MediPass (Medical Passport) - Sistem Informasi Medis Pribadi & QR Darurat

Aplikasi web **MediPass** memungkinkan pengguna menyimpan informasi medis pribadi (alergi, riwayat kondisi, obat rutin, serta kontak darurat) dan membagikannya secara selektif melalui **QR Code darurat** tanpa memerlukan login bagi penolong/tenaga medis.

> **Disclaimer Medis:** MediPass adalah sistem informasi medis pribadi untuk rujukan cepat kondisi darurat. Aplikasi ini **bukan alat diagnosis medis, bukan pengganti konsultasi dokter, dan bukan rekam medis resmi rumah sakit atau klinik**.

---

## Teknologi Utama

- **Framework:** Next.js 16 (App Router, JavaScript) + Tailwind CSS
- **Database & ORM:** Aiven PostgreSQL + Prisma ORM (`6.19.3`)
- **Autentikasi & Keamanan:** HTTP-only Cookie JWT (`jose` HS256), hashing password `bcryptjs` (salt rounds 12), validasi `zod`, proteksi `Origin` CSRF, serta _server-side filtering_ pada `/qr/[token]`
- **QR Code:** `qrcode` dengan token acak kriptografis 192-bit (`base64url`)

---

## Setup Lokal

1. **Install dependensi:**

    ```powershell
    npm install
    ```

2. **Siapkan environment `.env`:**
   Salin dari `.env.example` dan isi konfigurasi berikut:
    - `DATABASE_URL`: URI koneksi **Aiven PostgreSQL** (wajib menyertakan `?sslmode=require`; jika memakai PgBouncer pooler, gunakan URL pooler).
    - `DIRECT_URL`: URI koneksi direct Aiven PostgreSQL (jika tidak memakai pooler, isi sama dengan `DATABASE_URL`).
    - `JWT_SECRET`: String acak minimal 32 karakter (contoh generator: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
    - `NEXT_PUBLIC_APP_URL`: URL aplikasi (lokal: `http://localhost:3000`).

3. **Sinkronkan skema Prisma & isi data demo:**

    ```powershell
    npx prisma generate
    npx prisma db push
    npx prisma db seed
    ```

4. **Jalankan server development:**
    ```powershell
    npm run dev
    ```
    Buka [http://localhost:3000](http://localhost:3000).

---

## Akun Demo Hasil Seed (`prisma/seed.js`)

Baik akun **USER** maupun **ADMIN** masuk melalui halaman login yang sama (`/login`):

| Peran   | Email                    | Kata Sandi Default   | Tujuan Redirect |
| :------ | :----------------------- | :------------------- | :-------------- |
| `USER`  | `demo.user@medipass.id`  | `MediPassDemo2026!`  | `/dashboard`    |
| `ADMIN` | `demo.admin@medipass.id` | `AdminMediPass2026!` | `/admin`        |

> **Catatan Keamanan:** Role `ADMIN` hanya dapat mengelola status aktif akun pengguna (`FR-13`) dan **tidak** memiliki akses ke isi data medis, kontak darurat, maupun token QR pengguna.

---

## Pengujian & Verifikasi

```powershell
# Validasi skema database
npx prisma validate

# Linter
npm run lint

# Build produksi
npm run build

# Test suite otomatis skenario penerimaan (AT-01 s.d. AT-07)
npm test
```

---

## Panduan Deployment Produksi (HTTPS + Aiven PostgreSQL)

1. **Wajib HTTPS:**
   Cookie sesi `medipass_session` otomatis memakai flag `secure: true` ketika `NODE_ENV=production`. Pastikan platform hosting (Vercel, Railway, VPS + Nginx/Caddy, dll.) menyajikan aplikasi melalui **HTTPS** agar cookie autentikasi terkirim dengan benar.
2. **Environment Variables di Produksi:**
    - `DATABASE_URL` & `DIRECT_URL` mengarah ke instance **Aiven PostgreSQL** dengan `?sslmode=require`.
    - `JWT_SECRET` menggunakan kunci rahasia produksi yang baru (minimal 32–64 byte acak) dan **berbeda** dari lingkungan lokal.
    - `NEXT_PUBLIC_APP_URL` diisi domain publik HTTPS aplikasi (misal `https://medipass.example.com`) agar tautan di dalam QR Code mengarah ke domain produksi.
3. **Migrasi & Build di Server:**
    ```powershell
    npx prisma generate
    npx prisma db push
    npm run build
    npm start
    ```
4. **Verifikasi Pasca-Deploy:**
    - Pastikan `GET /api/health` mengembalikan `200 OK` (`database: "connected"`).
    - Uji login akun demo atau buat akun baru, aktifkan sebagian kolom privasi QR, lalu pindai QR dari ponsel untuk memastikan halaman `/qr/[token]` tampil responsif tanpa login dan menyembunyikan kolom yang non-aktif.
