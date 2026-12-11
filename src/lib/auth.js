import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import prisma from '@/lib/prisma';

export const SESSION_COOKIE_NAME = 'medipass_session';
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 hari
export const BCRYPT_SALT_ROUNDS = 12;
export const JWT_ISSUER = 'medipass';
export const JWT_AUDIENCE = 'medipass-web';

const VALID_ROLES = new Set(['USER', 'ADMIN']);
// Dummy hash bcrypt cost-12 untuk menyamakan waktu verifikasi saat email tidak ditemukan (anti user-enumeration)
const DUMMY_BCRYPT_HASH = '$2b$12$RFgJr5GbN.x6YWbDC6H/H.ZG3n0R8wxvcV9OGnhdkVoSymOtNB41a';

export class AuthError extends Error {
  constructor(message, status = 401, code = 'UNAUTHORIZED') {
    super(message);
    this.name = 'AuthError';
    this.status = status;
    this.code = code;
  }
}

function getJwtSecretKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET harus diatur pada environment dengan minimal 32 karakter.');
  }
  return new TextEncoder().encode(secret);
}

/**
 * Hash password satu arah menggunakan bcryptjs (salt rounds = 12).
 * Password mentah tidak pernah disimpan atau dicatat di log.
 */
export async function hashPassword(plainPassword) {
  if (typeof plainPassword !== 'string' || plainPassword.length === 0) {
    throw new Error('Password tidak valid untuk di-hash.');
  }
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
}

/**
 * Verifikasi password menggunakan bcrypt.compare secara constant-time.
 */
export async function verifyPassword(plainPassword, passwordHash) {
  if (
    typeof plainPassword !== 'string' ||
    typeof passwordHash !== 'string' ||
    plainPassword.length === 0 ||
    passwordHash.length === 0
  ) {
    return false;
  }
  return bcrypt.compare(plainPassword, passwordHash);
}

/**
 * Verifikasi password dengan proteksi timing side-channel ketika akun tidak ditemukan.
 */
export async function verifyPasswordConstantTime(plainPassword, passwordHash) {
  const safeCandidate = typeof plainPassword === 'string' && plainPassword.length > 0
    ? plainPassword
    : 'invalid-empty-password';

  if (typeof passwordHash !== 'string' || passwordHash.length === 0) {
    await bcrypt.compare(safeCandidate, DUMMY_BCRYPT_HASH);
    return false;
  }

  return bcrypt.compare(safeCandidate, passwordHash);
}

/**
 * Membuat signed JWT untuk sesi HTTP-only cookie.
 * Payload hanya menyimpan identitas minimal (sub & role), tanpa data medis.
 */
export async function signSessionToken({ userId, role }) {
  if (typeof userId !== 'string' || !userId || !VALID_ROLES.has(role)) {
    throw new Error('Payload sesi tidak valid.');
  }

  return new SignJWT({ role })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(userId)
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(getJwtSecretKey());
}

/**
 * Memverifikasi JWT sesi. Mengembalikan { userId, role } atau null jika tidak valid.
 */
export async function verifySessionToken(token) {
  if (typeof token !== 'string' || token.length === 0) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey(), {
      algorithms: ['HS256'],
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    });

    if (typeof payload.sub !== 'string' || !payload.sub || !VALID_ROLES.has(payload.role)) {
      return null;
    }

    return {
      userId: payload.sub,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAge = SESSION_DURATION_SECONDS) {
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge,
  };
}

export async function setSessionCookie({ userId, role }) {
  const token = await signSessionToken({ userId, role });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
  return token;
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    ...getSessionCookieOptions(0),
    expires: new Date(0),
  });
}

/**
 * Mengambil pengguna aktif saat ini dengan verifikasi penuh:
 * 1. Verifikasi signature & masa berlaku JWT di HTTP-only cookie
 * 2. Verifikasi ke database bahwa akun masih ada, isActive === true, dan role sesuai
 * Password hash tidak pernah diseleksi.
 */
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const payload = await verifySessionToken(token);
  if (!payload) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive || user.role !== payload.role) {
    return null;
  }

  return {
    id: user.id,
    userId: user.id,
    email: user.email,
    role: user.role,
    isActive: user.isActive,
  };
}

/**
 * Guard untuk route & API pemilik data pribadi (role USER atau ADMIN).
 * Menolak permintaan tanpa sesi (401) atau role di luar VALID_ROLES (403).
 * Isolasi data tetap dijamin oleh filter userId: session.userId di setiap query.
 */
export async function requireUser() {
  const session = await getCurrentUser();
  if (!session) {
    throw new AuthError('Autentikasi diperlukan. Silakan masuk terlebih dahulu.', 401, 'UNAUTHORIZED');
  }

  if (!VALID_ROLES.has(session.role)) {
    throw new AuthError('Akses ditolak. Peran akun tidak valid.', 403, 'FORBIDDEN');
  }

  return session;
}

/**
 * Guard untuk route & API khusus administrator (role ADMIN).
 */
export async function requireAdmin() {
  const session = await getCurrentUser();
  if (!session) {
    throw new AuthError('Autentikasi diperlukan. Silakan masuk terlebih dahulu.', 401, 'UNAUTHORIZED');
  }

  if (session.role !== 'ADMIN') {
    throw new AuthError('Akses ditolak. Khusus administrator.', 403, 'FORBIDDEN');
  }

  return session;
}

/**
 * Helper konsisten untuk mengubah AuthError menjadi HTTP Response JSON di Route Handler.
 */
export function authErrorResponse(error) {
  if (error instanceof AuthError) {
    return Response.json(
      { error: error.message },
      {
        status: error.status,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
  return null;
}
