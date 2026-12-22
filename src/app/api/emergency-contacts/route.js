import { connection } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { MAX_EMERGENCY_CONTACTS } from '@/lib/contactLimits';
import { requireUser, authErrorResponse } from '@/lib/auth';

const PHONE_PATTERN = /^[+\d][\d\s().-]{5,24}$/;

function emptyToNull(val) {
  if (typeof val !== 'string') return val ?? null;
  const trimmed = val.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function isValidRequiredPhone(val) {
  if (typeof val !== 'string' || !PHONE_PATTERN.test(val)) return false;
  const digitCount = val.replace(/\D/g, '').length;
  return digitCount >= 6 && digitCount <= 20;
}

const createContactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Nama kontak minimal 2 karakter.')
    .max(100, 'Nama kontak maksimal 100 karakter.'),
  relationship: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine((val) => val === null || val.length <= 60, {
      message: 'Hubungan maksimal 60 karakter.',
    }),
  phone: z
    .string()
    .trim()
    .refine(isValidRequiredPhone, {
      message: 'Format nomor telepon tidak valid (6–20 digit angka).',
    }),
});

export async function GET() {
  await connection();

  try {
    const session = await requireUser();

    const contacts = await prisma.emergencyContact.findMany({
      where: { userId: session.userId },
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        name: true,
        relationship: true,
        phone: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return Response.json(
      { contacts },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[EMERGENCY_CONTACTS_GET_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memuat daftar kontak darurat.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function POST(request) {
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

    const parsed = createContactSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Data kontak darurat tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { userId } = session;
    const contact = await prisma.$transaction(async (tx) => {
      // Kunci akun agar dua permintaan bersamaan tidak memakai slot terakhir.
      await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR UPDATE`;
      const count = await tx.emergencyContact.count({ where: { userId } });
      if (count >= MAX_EMERGENCY_CONTACTS) return null;

      return tx.emergencyContact.create({
        data: { userId, ...parsed.data },
        select: {
          id: true,
          name: true,
          relationship: true,
          phone: true,
          createdAt: true,
          updatedAt: true,
        },
      });
    });

    if (!contact) {
      return Response.json(
        { error: `Maksimal ${MAX_EMERGENCY_CONTACTS} kontak darurat per akun.` },
        { status: 409, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(
      {
        message: 'Kontak darurat berhasil ditambahkan.',
        contact,
      },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[EMERGENCY_CONTACTS_POST_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal menambahkan kontak darurat.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
