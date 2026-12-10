import crypto from 'node:crypto';

/**
 * Panjang entropi token QR: 24 byte = 192-bit kriptografis (32 karakter base64url).
 * Seluruh pembangkitan & lookup token dipusatkan di file ini agar upgrade lanjutan
 * ke tokenHash (SHA-256) + tokenCipher (AES-256-GCM) hanya menyentuh file ini & schema.
 */
export const QR_TOKEN_BYTES = 24;
const QR_TOKEN_PATTERN = /^[A-Za-z0-9_-]{32,64}$/;

/**
 * Daftar resmi field privasi QR sesuai QrFieldSetting pada prisma/schema.prisma.
 */
export const QR_FIELDS = Object.freeze([
  {
    key: 'fullName',
    label: 'Nama Lengkap',
    description: 'Menampilkan nama lengkap pemilik kartu medis.',
  },
  {
    key: 'bloodType',
    label: 'Golongan Darah',
    description: 'Menampilkan golongan darah & rhesus jika tersedia.',
  },
  {
    key: 'birthDate',
    label: 'Tanggal Lahir',
    description: 'Menampilkan tanggal lahir untuk identifikasi pasien.',
  },
  {
    key: 'allergies',
    label: 'Alergi',
    description: 'Menampilkan daftar alergi obat, makanan, atau zat tertentu.',
  },
  {
    key: 'conditions',
    label: 'Riwayat Kondisi Medis',
    description: 'Menampilkan riwayat penyakit atau kondisi kronis penting.',
  },
  {
    key: 'medications',
    label: 'Obat Rutin / Aktif',
    description: 'Menampilkan obat yang sedang dikonsumsi secara rutin.',
  },
  {
    key: 'emergencyContacts',
    label: 'Kontak Darurat',
    description: 'Menampilkan nama, hubungan, dan nomor telepon kontak darurat.',
  },
]);

export const QR_FIELD_KEYS = Object.freeze(QR_FIELDS.map((field) => field.key));
const QR_FIELD_KEY_SET = new Set(QR_FIELD_KEYS);

/**
 * Membangkitkan token acak kriptografis 192-bit (base64url) tanpa data medis di dalamnya.
 */
export function generateQrToken() {
  return crypto.randomBytes(QR_TOKEN_BYTES).toString('base64url');
}

/**
 * Validasi format token sebelum lookup database untuk mencegah input tidak valid.
 */
export function isValidQrTokenFormat(token) {
  return typeof token === 'string' && QR_TOKEN_PATTERN.test(token);
}

/**
 * Abstraksi filter lookup Prisma untuk QrAccess.
 * (Future upgrade: ganti ke { tokenHash: sha256(rawToken) } tanpa mengubah pemanggil).
 */
export function buildQrLookupWhere(rawToken) {
  return { token: rawToken };
}

/**
 * Abstraksi pembacaan token aktif milik pemilik untuk render gambar QR di dashboard.
 * (Future upgrade: dekripsi tokenCipher dengan AES-256-GCM di sini).
 */
export function resolveStoredQrToken(qrAccessRecord) {
  return qrAccessRecord?.token ?? null;
}

/**
 * Membentuk URL publik halaman pemindai QR tanpa menyertakan data medis apa pun.
 */
export function buildQrPublicUrl(token, originOverride) {
  const baseUrl = (originOverride || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000')
    .trim()
    .replace(/\/+$/, '');
  return `${baseUrl}/qr/${encodeURIComponent(token)}`;
}

/**
 * Mengecek apakah fieldKey termasuk dalam daftar resmi yang didukung sistem.
 */
export function isValidQrFieldKey(fieldKey) {
  return typeof fieldKey === 'string' && QR_FIELD_KEY_SET.has(fieldKey);
}

/**
 * Pengaturan privasi default saat registrasi akun baru: semua field non-aktif (false).
 */
export function getDefaultQrFieldSettings() {
  return QR_FIELD_KEYS.map((fieldKey) => ({
    fieldKey,
    isEnabled: false,
  }));
}

/**
 * Mengubah daftar QrFieldSetting menjadi map boolean dengan prinsip fail-closed (default false).
 */
export function normalizeQrFieldSettingsMap(fieldSettings = []) {
  const map = Object.fromEntries(QR_FIELD_KEYS.map((key) => [key, false]));

  if (Array.isArray(fieldSettings)) {
    for (const item of fieldSettings) {
      if (item && QR_FIELD_KEY_SET.has(item.fieldKey)) {
        map[item.fieldKey] = item.isEnabled === true;
      }
    }
  }

  return map;
}

function sanitizeMedicalRecords(records, category) {
  if (!Array.isArray(records)) {
    return [];
  }

  return records
    .filter((record) => record && record.category === category)
    .map((record) => ({
      id: record.id,
      title: record.title,
      description: record.description ?? null,
      status: record.status ?? null,
      recordedAt:
        record.recordedAt instanceof Date
          ? record.recordedAt.toISOString()
          : (record.recordedAt ?? null),
    }));
}

function sanitizeEmergencyContacts(contacts) {
  if (!Array.isArray(contacts)) {
    return [];
  }

  return contacts.map((contact) => ({
    id: contact.id,
    name: contact.name,
    relationship: contact.relationship ?? null,
    phone: contact.phone,
  }));
}

/**
 * Filter privasi server-side untuk halaman publik /qr/[token].
 * KRITIS (AT-04, NFR-02): Hanya field dengan isEnabled === true yang dimasukkan
 * ke objek hasil. Field non-aktif TIDAK disertakan sama sekali agar tidak bocor
 * ke HTML maupun RSC payload.
 */
export function filterPublicQrData({
  profile = null,
  medicalRecords = [],
  emergencyContacts = [],
  fieldSettings = [],
}) {
  const enabledMap = normalizeQrFieldSettingsMap(fieldSettings);
  const enabledFieldKeys = QR_FIELD_KEYS.filter((key) => enabledMap[key] === true);
  const data = {};

  if (enabledMap.fullName) {
    data.fullName = profile?.fullName ?? null;
  }

  if (enabledMap.bloodType) {
    data.bloodType = profile?.bloodType ?? null;
  }

  if (enabledMap.birthDate) {
    data.birthDate =
      profile?.birthDate instanceof Date
        ? profile.birthDate.toISOString()
        : (profile?.birthDate ?? null);
  }

  if (enabledMap.allergies) {
    data.allergies = sanitizeMedicalRecords(medicalRecords, 'ALLERGY');
  }

  if (enabledMap.conditions) {
    data.conditions = sanitizeMedicalRecords(medicalRecords, 'CONDITION');
  }

  if (enabledMap.medications) {
    data.medications = sanitizeMedicalRecords(medicalRecords, 'MEDICATION');
  }

  if (enabledMap.emergencyContacts) {
    data.emergencyContacts = sanitizeEmergencyContacts(emergencyContacts);
  }

  return {
    enabledFieldKeys,
    data,
  };
}
