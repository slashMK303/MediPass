import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireUser, authErrorResponse } from '@/lib/auth';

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

const updateRecordSchema = z
  .object({
    category: z.enum(['ALLERGY', 'CONDITION', 'MEDICATION']).optional(),
    title: z
      .string()
      .trim()
      .min(2, 'Judul atau nama catatan minimal 2 karakter.')
      .max(150, 'Judul atau nama catatan maksimal 150 karakter.')
      .optional(),
    description: z
      .union([z.string(), z.null()])
      .transform((val) => emptyToNull(val))
      .refine((val) => val === null || val.length <= 1000, {
        message: 'Keterangan maksimal 1000 karakter.',
      })
      .optional(),
    recordedAt: z
      .union([z.string(), z.null()])
      .transform((val) => emptyToNull(val))
      .refine(isValidIsoDateString, {
        message: 'Format tanggal tidak valid.',
      })
      .transform((val) => (val ? new Date(val) : null))
      .optional(),
    status: z
      .union([z.string(), z.null()])
      .transform((val) => emptyToNull(val))
      .refine((val) => val === null || val.length <= 80, {
        message: 'Status maksimal 80 karakter.',
      })
      .optional(),
  })
  .refine((data) => Object.values(data).some((val) => val !== undefined), {
    message: 'Minimal satu kolom harus diperbarui.',
  });

export async function PATCH(request, { params }) {
  try {
    const session = await requireUser();
    const { id } = await params;

    if (!id || typeof id !== 'string') {
      return Response.json(
        { error: 'ID catatan medis tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: 'Format data permintaan tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const parsed = updateRecordSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Data pembaruan tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const updateData = Object.fromEntries(
      Object.entries(parsed.data).filter(([, value]) => value !== undefined)
    );

    // Anti-IDOR atomik di level SQL: klausa WHERE wajib menyertakan id DAN userId milik sesi
    const updated = await prisma.$transaction(async (tx) => {
      const result = await tx.medicalRecord.updateMany({
        where: { id, userId: session.userId },
        data: updateData,
      });

      if (result.count === 0) {
        return null;
      }

      return tx.medicalRecord.findFirst({
        where: { id, userId: session.userId },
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
    });

    if (!updated) {
      return Response.json(
        { error: 'Catatan medis tidak ditemukan.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(
      {
        message: 'Informasi medis berhasil diperbarui.',
        record: updated,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[MEDICAL_RECORDS_PATCH_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memperbarui informasi medis.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function DELETE(_request, { params }) {
  try {
    const session = await requireUser();
    const { id } = await params;

    if (!id || typeof id !== 'string') {
      return Response.json(
        { error: 'ID catatan medis tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Anti-IDOR atomik di level SQL: DELETE ... WHERE id = $1 AND userId = $2
    const deleted = await prisma.medicalRecord.deleteMany({
      where: { id, userId: session.userId },
    });

    if (deleted.count === 0) {
      return Response.json(
        { error: 'Catatan medis tidak ditemukan.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(
      { message: 'Informasi medis berhasil dihapus.' },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[MEDICAL_RECORDS_DELETE_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal menghapus informasi medis.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
