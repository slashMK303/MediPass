import { connection } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireUser, authErrorResponse } from '@/lib/auth';

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const GENDERS = ['Laki-laki', 'Perempuan', 'Lainnya'];
const ISO_DATE_PREFIX = /^\d{4}-\d{2}-\d{2}(?:T.*)?$/;
const PHONE_PATTERN = /^[+\d][\d\s().-]{5,24}$/;

function emptyToNull(val) {
  if (typeof val !== 'string') return val ?? null;
  const trimmed = val.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function isValidBirthDateString(val) {
  if (val === null) return true;
  if (typeof val !== 'string' || !ISO_DATE_PREFIX.test(val)) return false;
  const parsed = new Date(val);
  if (Number.isNaN(parsed.getTime())) return false;
  const year = parsed.getUTCFullYear();
  return year >= 1900 && parsed.getTime() <= Date.now() + 86_400_000;
}

function isValidPhone(val) {
  if (val === null) return true;
  if (typeof val !== 'string' || !PHONE_PATTERN.test(val)) return false;
  const digitCount = val.replace(/\D/g, '').length;
  return digitCount >= 6 && digitCount <= 20;
}

const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter.')
    .max(100, 'Nama lengkap maksimal 100 karakter.'),
  birthDate: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine(isValidBirthDateString, {
      message: 'Tanggal lahir tidak valid.',
    })
    .transform((val) => (val ? new Date(val) : null)),
  gender: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine((val) => val === null || GENDERS.includes(val), {
      message: 'Pilihan jenis kelamin tidak valid.',
    }),
  bloodType: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine((val) => val === null || BLOOD_TYPES.includes(val), {
      message: 'Golongan darah tidak valid.',
    }),
  phone: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine(isValidPhone, {
      message: 'Format nomor telepon tidak valid (6–20 digit angka).',
    }),
  address: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine((val) => val === null || val.length <= 300, {
      message: 'Alamat maksimal 300 karakter.',
    }),
});

export async function GET() {
  await connection();

  try {
    const session = await requireUser();

    const profile = await prisma.profile.findUnique({
      where: { userId: session.userId },
      select: {
        id: true,
        fullName: true,
        birthDate: true,
        gender: true,
        phone: true,
        address: true,
        bloodType: true,
        updatedAt: true,
      },
    });

    return Response.json(
      {
        profile: profile ?? {
          fullName: '',
          birthDate: null,
          gender: null,
          phone: null,
          address: null,
          bloodType: null,
        },
        email: session.email,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[PROFILE_GET_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memuat data profil.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function PUT(request) {
  try {
    const session = await requireUser();

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: 'Format data permintaan tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const parsed = profileSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Data profil tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { fullName, birthDate, gender, bloodType, phone, address } = parsed.data;

    const profile = await prisma.profile.upsert({
      where: { userId: session.userId },
      update: {
        fullName,
        birthDate,
        gender,
        bloodType,
        phone,
        address,
      },
      create: {
        userId: session.userId,
        fullName,
        birthDate,
        gender,
        bloodType,
        phone,
        address,
      },
      select: {
        id: true,
        fullName: true,
        birthDate: true,
        gender: true,
        phone: true,
        address: true,
        bloodType: true,
        updatedAt: true,
      },
    });

    return Response.json(
      {
        message: 'Profil berhasil diperbarui.',
        profile,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[PROFILE_PUT_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal menyimpan perubahan profil.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
