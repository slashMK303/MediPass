import { connection } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireUser, authErrorResponse } from '@/lib/auth';

const VALID_CATEGORIES = ['ALLERGY', 'CONDITION', 'MEDICATION'];
const ISO_DATE_PREFIX = /^\d{4}-\d{2}-\d{2}(?:T.*)?$/;

function emptyToNull(val) {
  if (typeof val !== 'string') return val ?? null;
  const trimmed = val.trim();
  return trimmed.length === 0 ? null : trimmed;
}

function isValidIsoDateString(val) {
  if (val === null) return true;
  if (typeof val !== 'string' || !ISO_DATE_PREFIX.test(val)) return false;
  const parsed = new Date(val);
  if (Number.isNaN(parsed.getTime())) return false;
  const year = parsed.getUTCFullYear();
  return year >= 1900 && year <= 2100;
}

const createRecordSchema = z.object({
  category: z.enum(['ALLERGY', 'CONDITION', 'MEDICATION'], {
    error: 'Kategori informasi medis tidak valid.',
  }),
  title: z
    .string()
    .trim()
    .min(2, 'Judul atau nama catatan minimal 2 karakter.')
    .max(150, 'Judul atau nama catatan maksimal 150 karakter.'),
  description: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine((val) => val === null || val.length <= 1000, {
      message: 'Keterangan maksimal 1000 karakter.',
    }),
  recordedAt: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine(isValidIsoDateString, {
      message: 'Format tanggal tidak valid.',
    })
    .transform((val) => (val ? new Date(val) : null)),
  status: z
    .union([z.string(), z.null()])
    .optional()
    .transform((val) => emptyToNull(val))
    .refine((val) => val === null || val.length <= 80, {
      message: 'Status maksimal 80 karakter.',
    }),
});

export async function GET(request) {
  await connection();

  try {
    const session = await requireUser();

    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');

    if (category && !VALID_CATEGORIES.includes(category)) {
      return Response.json(
        { error: 'Parameter kategori tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const where = {
      userId: session.userId,
      ...(category ? { category } : {}),
    };

    const records = await prisma.medicalRecord.findMany({
      where,
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        category: true,
        title: true,
        description: true,
        recordedAt: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return Response.json(
      { records },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[MEDICAL_RECORDS_GET_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memuat data informasi medis.' },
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

    const parsed = createRecordSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Data informasi medis tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { category, title, description, recordedAt, status } = parsed.data;

    const record = await prisma.medicalRecord.create({
      data: {
        userId: session.userId,
        category,
        title,
        description,
        recordedAt,
        status,
      },
      select: {
        id: true,
        category: true,
        title: true,
        description: true,
        recordedAt: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return Response.json(
      {
        message: 'Informasi medis berhasil ditambahkan.',
        record,
      },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[MEDICAL_RECORDS_POST_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal menambahkan informasi medis.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
