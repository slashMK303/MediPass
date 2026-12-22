import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const PORT = Number(process.env.TEST_PORT || 3099);
const BASE_URL = process.env.TEST_BASE_URL || `http://127.0.0.1:${PORT}`;
const RUN_ID = crypto.randomBytes(4).toString('hex');

const USER_A_EMAIL = `test-user-a-${RUN_ID}@medipass.local`;
const USER_B_EMAIL = `test-user-b-${RUN_ID}@medipass.local`;
const ADMIN_EMAIL = `test-admin-${RUN_ID}@medipass.local`;
const TEST_PASSWORD = 'PasswordKuat123!';

const prisma = new PrismaClient();
let serverProcess = null;

function extractSessionCookie(response) {
  const setCookies =
    typeof response.headers.getSetCookie === 'function'
      ? response.headers.getSetCookie()
      : [response.headers.get('set-cookie')].filter(Boolean);

  for (const raw of setCookies) {
    if (raw.startsWith('medipass_session=')) {
      return raw.split(';')[0];
    }
  }
  return null;
}

async function waitForServer(url, timeoutMs = 45000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const res = await fetch(`${url}/api/health`);
      if (res.status === 200 || res.status === 503) {
        return;
      }
    } catch {
      // Server masih startup
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Server Next.js tidak siap dalam ${timeoutMs}ms di ${url}`);
}

async function apiFetch(path, options = {}) {
  const { cookie, headers = {}, ...rest } = options;
  const mergedHeaders = {
    ...headers,
    ...(cookie ? { Cookie: cookie } : {}),
  };
  return fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: mergedHeaders,
  });
}

describe('MediPass Acceptance Tests (AT-01 s.d. AT-07)', () => {
  let userAId = null;
  let userACookie = null;
  let userBCookie = null;
  let adminCookie = null;
  let userBId = null;

  let allergyRecordId = null;
  let emergencyContactId = null;
  let firstQrToken = null;
  let rotatedQrToken = null;

  before(async () => {
    if (!process.env.TEST_BASE_URL) {
      serverProcess = spawn(
        process.execPath,
        ['./node_modules/next/dist/bin/next', 'start', '-p', String(PORT), '-H', '127.0.0.1'],
        {
          cwd: process.cwd(),
          env: {
            ...process.env,
            NEXT_PUBLIC_APP_URL: BASE_URL,
          },
          stdio: 'pipe',
        }
      );

      await waitForServer(BASE_URL);
    }

    // Siapkan akun ADMIN uji dengan password ter-hash bcryptjs (cost 12)
    const adminHash = await bcrypt.hash(TEST_PASSWORD, 12);
    await prisma.user.create({
      data: {
        email: ADMIN_EMAIL,
        passwordHash: adminHash,
        role: 'ADMIN',
        isActive: true,
        profile: {
          create: { fullName: 'Admin Uji MediPass' },
        },
      },
    });
  });

  after(async () => {
    try {
      await prisma.user.deleteMany({
        where: {
          email: { in: [USER_A_EMAIL, USER_B_EMAIL, ADMIN_EMAIL] },
        },
      });
    } finally {
      await prisma.$disconnect();
      if (serverProcess && !serverProcess.killed) {
        if (process.platform === 'win32' && serverProcess.pid) {
          spawn('taskkill', ['/pid', String(serverProcess.pid), '/f', '/t']);
        } else {
          serverProcess.kill('SIGTERM');
        }
      }
    }
  });

  it('Health Check: GET /api/health merespons 200 OK dan terhubung ke Aiven PostgreSQL', async () => {
    const res = await apiFetch('/api/health');
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');
  });

  it('AT-01: Registrasi valid (hash bcrypt), tolak duplikat, dan login 2 role via /api/auth/login', async () => {
    // 1. Registrasi User A
    const regRes = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Budi Santoso Uji',
        email: USER_A_EMAIL,
        password: TEST_PASSWORD,
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    userAId = regBody.user.id;
    assert.equal(regBody.user.role, 'USER');
    assert.equal(regBody.redirectTo, '/dashboard');
    assert.equal('passwordHash' in regBody.user, false);

    // Pastikan password di DB ter-hash bcryptjs (bukan plaintext) & default 7 QrFieldSetting false
    const dbUserA = await prisma.user.findUnique({
      where: { email: USER_A_EMAIL },
      include: { qrFieldSettings: true },
    });
    assert.ok(dbUserA);
    assert.notEqual(dbUserA.passwordHash, TEST_PASSWORD);
    assert.match(dbUserA.passwordHash, /^\$2[aby]\$12\$/);
    assert.equal(dbUserA.qrFieldSettings.length, 7);
    assert.equal(
      dbUserA.qrFieldSettings.every((s) => s.isEnabled === false),
      true
    );

    // 2. Email duplikat ditolak 409
    const dupRes = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Duplikat',
        email: USER_A_EMAIL,
        password: TEST_PASSWORD,
      }),
    });
    assert.equal(dupRes.status, 409);

    // 3. Login password salah ditolak 401
    const wrongRes = await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: USER_A_EMAIL,
        password: 'PasswordSalah999!',
      }),
    });
    assert.equal(wrongRes.status, 401);

    // 4. Login User A -> /dashboard
    const loginUserRes = await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: USER_A_EMAIL,
        password: TEST_PASSWORD,
      }),
    });
    assert.equal(loginUserRes.status, 200);
    const loginUserBody = await loginUserRes.json();
    assert.equal(loginUserBody.redirectTo, '/dashboard');
    userACookie = extractSessionCookie(loginUserRes);
    assert.ok(userACookie, 'Cookie sesi User A harus diset');

    // 5. Login Admin di endpoint yang sama -> /admin
    const loginAdminRes = await apiFetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: ADMIN_EMAIL,
        password: TEST_PASSWORD,
      }),
    });
    assert.equal(loginAdminRes.status, 200);
    const loginAdminBody = await loginAdminRes.json();
    assert.equal(loginAdminBody.user.role, 'ADMIN');
    assert.equal(loginAdminBody.redirectTo, '/admin');
    adminCookie = extractSessionCookie(loginAdminRes);
    assert.ok(adminCookie, 'Cookie sesi Admin harus diset');
  });

  it('Hanya ADMIN dapat membuka Kelola User dan mengakses API admin', async () => {
    const userPage = await apiFetch('/admin', { cookie: userACookie, redirect: 'manual' });
    assert.ok([302, 303, 307, 308].includes(userPage.status));
    assert.equal(new URL(userPage.headers.get('location'), BASE_URL).pathname, '/dashboard');

    const userList = await apiFetch('/api/admin/users', { cookie: userACookie });
    assert.equal(userList.status, 403);
    const userUpdate = await apiFetch('/api/admin/users', {
      method: 'PATCH',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userAId, isActive: false }),
    });
    assert.equal(userUpdate.status, 403);

    for (const path of ['/admin', '/dashboard']) {
      const page = await apiFetch(path, { cookie: adminCookie, redirect: 'manual' });
      assert.equal(page.status, 200);
      assert.match(await page.text(), /Kelola User/);
    }
    const adminList = await apiFetch('/api/admin/users', { cookie: adminCookie });
    assert.equal(adminList.status, 200);
  });

  it('AT-02: Akses halaman dan API privat tanpa login ditolak', async () => {
    const dashRes = await apiFetch('/dashboard', { redirect: 'manual' });
    assert.ok([302, 303, 307, 308].includes(dashRes.status));
    assert.match(dashRes.headers.get('location') || '', /\/login/);

    const adminPageRes = await apiFetch('/admin', { redirect: 'manual' });
    assert.ok([302, 303, 307, 308].includes(adminPageRes.status));
    assert.match(adminPageRes.headers.get('location') || '', /\/login/);

    for (const endpoint of [
      '/api/profile',
      '/api/medical-records',
      '/api/emergency-contacts',
      '/api/qr',
      '/api/admin/users',
    ]) {
      const res = await apiFetch(endpoint);
      assert.equal(res.status, 401, `Endpoint ${endpoint} harus menolak akses tanpa sesi`);
    }
  });

  it('AT-03: CRUD profil, alergi, kondisi, obat, dan kontak darurat tersimpan ke PostgreSQL', async () => {
    // Update profil
    const putProfile = await apiFetch('/api/profile', {
      method: 'PUT',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Budi Santoso Updated',
        birthDate: '1995-05-15',
        gender: 'Laki-laki',
        bloodType: 'O+',
        phone: '081234567890',
        address: 'Jl. Rahasia Pribadi No. 99',
      }),
    });
    assert.equal(putProfile.status, 200);

    const getProfile = await apiFetch('/api/profile', { cookie: userACookie });
    assert.equal(getProfile.status, 200);
    const profileBody = await getProfile.json();
    assert.equal(profileBody.profile.bloodType, 'O+');

    // Create Alergi, Kondisi, Obat
    const createAllergy = await apiFetch('/api/medical-records', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'ALLERGY',
        title: 'Alergi Penisilin Berat',
        status: 'Berat',
        description: 'Sesak napas dan ruam parah',
      }),
    });
    assert.equal(createAllergy.status, 201);
    allergyRecordId = (await createAllergy.json()).record.id;

    const createCondition = await apiFetch('/api/medical-records', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'CONDITION',
        title: 'Asma Rahasia Kronis',
        status: 'Terkontrol',
      }),
    });
    assert.equal(createCondition.status, 201);

    const createMed = await apiFetch('/api/medical-records', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'MEDICATION',
        title: 'Salbutamol Rahasia 100mcg',
        status: 'Saat Sesak',
      }),
    });
    assert.equal(createMed.status, 201);

    // Update Alergi
    const patchAllergy = await apiFetch(`/api/medical-records/${allergyRecordId}`, {
      method: 'PATCH',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: 'Anafilaksis — hindari antibiotik beta-laktam',
      }),
    });
    assert.equal(patchAllergy.status, 200);

    // Create & Update Kontak Darurat
    const createContact = await apiFetch('/api/emergency-contacts', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Siti Kontak Rahasia',
        relationship: 'Istri',
        phone: '081299998888',
      }),
    });
    assert.equal(createContact.status, 201);
    emergencyContactId = (await createContact.json()).contact.id;

    const patchContact = await apiFetch(`/api/emergency-contacts/${emergencyContactId}`, {
      method: 'PATCH',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ relationship: 'Keluarga Inti' }),
    });
    assert.equal(patchContact.status, 200);
  });

  it('Membatasi kontak darurat saat dua permintaan memperebutkan slot terakhir', async () => {
    const addContact = (name) => apiFetch('/api/emergency-contacts', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, phone: '081234567890' }),
    });

    const results = await Promise.all([addContact('Kontak A'), addContact('Kontak B')]);
    assert.deepEqual(results.map((res) => res.status).sort(), [201, 409]);
    const created = await results.find((res) => res.status === 201).json();
    const remove = (id) => apiFetch(`/api/emergency-contacts/${id}`, {
      method: 'DELETE',
      cookie: userACookie,
    });
    assert.equal((await remove(created.contact.id)).status, 200);
    const replacement = await addContact('Kontak Pengganti');
    assert.equal(replacement.status, 201);
    assert.equal((await remove((await replacement.json()).contact.id)).status, 200);
  });

  it('AT-04 & AT-05: Halaman /qr/[token] terbuka tanpa login dan HANYA memuat field yang diaktifkan', async () => {
    // Generate QR
    const genRes = await apiFetch('/api/qr', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'generate' }),
    });
    assert.equal(genRes.status, 201);
    const genBody = await genRes.json();
    assert.ok(genBody.qr.publicUrl);
    firstQrToken = genBody.qr.publicUrl.split('/qr/')[1];
    assert.ok(firstQrToken && firstQrToken.length >= 32);

    // Aktifkan HANYA allergies = true (field lain false)
    const putPriv = await apiFetch('/api/qr', {
      method: 'PUT',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        settings: {
          fullName: false,
          bloodType: false,
          birthDate: false,
          allergies: true,
          conditions: false,
          medications: false,
          emergencyContacts: false,
        },
      }),
    });
    assert.equal(putPriv.status, 200);

    // Akses publik TANPA login (AT-05)
    const publicRes = await apiFetch(`/qr/${firstQrToken}`);
    assert.equal(publicRes.status, 200);
    assert.equal(publicRes.headers.get('referrer-policy'), 'no-referrer');
    assert.match(publicRes.headers.get('x-robots-tag') || '', /noindex/i);

    const html = await publicRes.text();
    // Field aktif WAJIB tampil
    assert.match(html, /Alergi Penisilin Berat/);
    // Field non-aktif DILARANG muncul di HTML maupun RSC payload (AT-04)
    assert.doesNotMatch(html, /Asma Rahasia Kronis/);
    assert.doesNotMatch(html, /Salbutamol Rahasia 100mcg/);
    assert.doesNotMatch(html, /Siti Kontak Rahasia/);
    assert.doesNotMatch(html, /081299998888/);
    assert.doesNotMatch(html, /Budi Santoso Updated/);
    assert.doesNotMatch(html, /Jl\. Rahasia Pribadi/);

    // Log akses minimal tercatat (FR-12)
    const qrStateRes = await apiFetch('/api/qr', { cookie: userACookie });
    const qrStateBody = await qrStateRes.json();
    assert.ok(
      qrStateBody.logs.some((log) => log.event === 'VALID_ACCESS'),
      'Log VALID_ACCESS harus tercatat'
    );
  });

  it('AT-06: Setelah rotasi dan nonaktifkan QR, token lama langsung ditolak', async () => {
    // Rotasi QR
    const rotRes = await apiFetch('/api/qr', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'rotate' }),
    });
    assert.equal(rotRes.status, 200);
    const rotBody = await rotRes.json();
    rotatedQrToken = rotBody.qr.publicUrl.split('/qr/')[1];
    assert.notEqual(rotatedQrToken, firstQrToken);

    // Token lama harus langsung ditolak
    const oldTokenRes = await apiFetch(`/qr/${firstQrToken}`);
    const oldHtml = await oldTokenRes.text();
    assert.match(oldHtml, /QR Code Tidak Valid atau Dinonaktifkan/);
    assert.doesNotMatch(oldHtml, /Alergi Penisilin Berat/);

    // Token baru harus aktif
    const newTokenRes = await apiFetch(`/qr/${rotatedQrToken}`);
    const newHtml = await newTokenRes.text();
    assert.match(newHtml, /Alergi Penisilin Berat/);

    // Nonaktifkan (revoke) QR
    const revRes = await apiFetch('/api/qr', {
      method: 'POST',
      cookie: userACookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'revoke' }),
    });
    assert.equal(revRes.status, 200);
    const revBody = await revRes.json();
    assert.equal(revBody.qr, null);

    // Token baru juga langsung ditolak setelah revoke
    const afterRevokeRes = await apiFetch(`/qr/${rotatedQrToken}`);
    const afterRevokeHtml = await afterRevokeRes.text();
    assert.match(afterRevokeHtml, /QR Code Tidak Valid atau Dinonaktifkan/);
    assert.doesNotMatch(afterRevokeHtml, /Alergi Penisilin Berat/);
  });

  it('AT-07: Anti-IDOR lintas-akun, isolasi ADMIN dari data medis, dan proteksi CSRF Origin', async () => {
    // Registrasi User B
    const regB = await apiFetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Penyerang Uji B',
        email: USER_B_EMAIL,
        password: TEST_PASSWORD,
      }),
    });
    assert.equal(regB.status, 201);
    userBId = (await regB.json()).user.id;
    userBCookie = extractSessionCookie(regB);
    assert.ok(userBCookie);

    // User B mencoba ubah & hapus record medis milik User A -> 404
    const idorPatchMed = await apiFetch(`/api/medical-records/${allergyRecordId}`, {
      method: 'PATCH',
      cookie: userBCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Diubah User B' }),
    });
    assert.equal(idorPatchMed.status, 404);

    const idorDelMed = await apiFetch(`/api/medical-records/${allergyRecordId}`, {
      method: 'DELETE',
      cookie: userBCookie,
    });
    assert.equal(idorDelMed.status, 404);

    // User B mencoba ubah & hapus kontak darurat milik User A -> 404
    const idorPatchContact = await apiFetch(`/api/emergency-contacts/${emergencyContactId}`, {
      method: 'PATCH',
      cookie: userBCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Diubah User B' }),
    });
    assert.equal(idorPatchContact.status, 404);

    const idorDelContact = await apiFetch(`/api/emergency-contacts/${emergencyContactId}`, {
      method: 'DELETE',
      cookie: userBCookie,
    });
    assert.equal(idorDelContact.status, 404);

    // User B mencoba mengakses endpoint admin -> 403
    const userToAdmin = await apiFetch('/api/admin/users', { cookie: userBCookie });
    assert.equal(userToAdmin.status, 403);

    // ADMIN dapat mengakses data pribadinya sendiri, tetapi tetap terisolasi anti-IDOR dari data medis User A
    const adminOwnProfile = await apiFetch('/api/profile', { cookie: adminCookie });
    assert.equal(adminOwnProfile.status, 200);

    const adminIdorMed = await apiFetch(`/api/medical-records/${allergyRecordId}`, {
      method: 'PATCH',
      cookie: adminCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Diubah Admin' }),
    });
    assert.equal(adminIdorMed.status, 404);

    const adminIdorContact = await apiFetch(`/api/emergency-contacts/${emergencyContactId}`, {
      method: 'DELETE',
      cookie: adminCookie,
    });
    assert.equal(adminIdorContact.status, 404);

    // ADMIN bisa melihat daftar akun minimal & menonaktifkan User B
    const adminList = await apiFetch('/api/admin/users', { cookie: adminCookie });
    assert.equal(adminList.status, 200);
    const adminListBody = await adminList.json();
    const targetInList = adminListBody.users.find((u) => u.id === userBId);
    assert.ok(targetInList);
    assert.equal('passwordHash' in targetInList, false);

    const deactivateB = await apiFetch('/api/admin/users', {
      method: 'PATCH',
      cookie: adminCookie,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: userBId, isActive: false }),
    });
    assert.equal(deactivateB.status, 200);

    // Sesi lama User B langsung ditolak (401) setelah akun dinonaktifkan
    const inactiveCheck = await apiFetch('/api/profile', { cookie: userBCookie });
    assert.equal(inactiveCheck.status, 401);

    // Proteksi CSRF Origin pada mutasi lintas-asal -> 403
    const csrfRes = await apiFetch('/api/qr', {
      method: 'POST',
      cookie: userACookie,
      headers: {
        'Content-Type': 'application/json',
        Origin: 'https://evil-attacker.example',
      },
      body: JSON.stringify({ action: 'generate' }),
    });
    assert.equal(csrfRes.status, 403);
  });
});
