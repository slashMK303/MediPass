import { z } from 'zod';
import prisma from '@/lib/prisma';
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

const updateContactSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Nama kontak minimal 2 karakter.')
      .max(100, 'Nama kontak maksimal 100 karakter.')
      .optional(),
    relationship: z
      .union([z.string(), z.null()])
      .transform((val) => emptyToNull(val))
      .refine((val) => val === null || val.length <= 60, {
        message: 'Hubungan maksimal 60 karakter.',
      })
      .optional(),
    phone: z
      .string()
      .trim()
      .refine(isValidRequiredPhone, {
        message: 'Format nomor telepon tidak valid (6–20 digit angka).',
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
        { error: 'ID kontak darurat tidak valid.' },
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

    const parsed = updateContactSchema.safeParse(body);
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
      const result = await tx.emergencyContact.updateMany({
        where: { id, userId: session.userId },
        data: updateData,
      });

      if (result.count === 0) {
        return null;
      }

      return tx.emergencyContact.findFirst({
        where: { id, userId: session.userId },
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

    if (!updated) {
      return Response.json(
        { error: 'Kontak darurat tidak ditemukan.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(
      {
        message: 'Kontak darurat berhasil diperbarui.',
        contact: updated,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[EMERGENCY_CONTACTS_PATCH_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memperbarui kontak darurat.' },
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
        { error: 'ID kontak darurat tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    // Anti-IDOR atomik di level SQL: DELETE ... WHERE id = $1 AND userId = $2
    const deleted = await prisma.emergencyContact.deleteMany({
      where: { id, userId: session.userId },
    });

    if (deleted.count === 0) {
      return Response.json(
        { error: 'Kontak darurat tidak ditemukan.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    return Response.json(
      { message: 'Kontak darurat berhasil dihapus.' },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[EMERGENCY_CONTACTS_DELETE_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal menghapus kontak darurat.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
