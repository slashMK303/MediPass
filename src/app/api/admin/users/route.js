import { connection } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireAdmin, authErrorResponse } from '@/lib/auth';

const updateUserStatusSchema = z.object({
  userId: z.string().trim().min(1, 'ID pengguna wajib diisi.'),
  isActive: z.boolean({
    error: 'Status aktif harus berupa boolean.',
  }),
});

/**
 * Manajemen akun terbatas untuk role ADMIN (FR-13):
 * Hanya mengembalikan identitas akun minimal (id, email, role, isActive, fullName).
 * DILARANG keras mengakses tabel MedicalRecord, EmergencyContact, atau QrAccess.
 */
export async function GET() {
  await connection();

  try {
    await requireAdmin();

    const users = await prisma.user.findMany({
      orderBy: [{ createdAt: 'desc' }],
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        profile: {
          select: {
            fullName: true,
          },
        },
      },
    });

    const formatted = users.map((u) => ({
      id: u.id,
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      fullName: u.profile?.fullName ?? null,
      createdAt: u.createdAt,
      updatedAt: u.updatedAt,
    }));

    return Response.json(
      { users: formatted },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[ADMIN_USERS_GET_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memuat daftar akun pengguna.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}

export async function PATCH(request) {
  try {
    const adminSession = await requireAdmin();

    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: 'Format data permintaan tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const parsed = updateUserStatusSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Data pembaruan status akun tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { userId, isActive } = parsed.data;

    if (userId === adminSession.userId && isActive === false) {
      return Response.json(
        { error: 'Anda tidak dapat menonaktifkan akun administrator yang sedang Anda gunakan.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!existing) {
      return Response.json(
        { error: 'Akun pengguna tidak ditemukan.' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: {
        id: true,
        email: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        profile: {
          select: {
            fullName: true,
          },
        },
      },
    });

    return Response.json(
      {
        message: isActive
          ? 'Akun pengguna berhasil diaktifkan.'
          : 'Akun pengguna berhasil dinonaktifkan.',
        user: {
          id: updated.id,
          email: updated.email,
          role: updated.role,
          isActive: updated.isActive,
          fullName: updated.profile?.fullName ?? null,
          createdAt: updated.createdAt,
          updatedAt: updated.updatedAt,
        },
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    const authRes = authErrorResponse(error);
    if (authRes) return authRes;

    console.error('[ADMIN_USERS_PATCH_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal memperbarui status akun pengguna.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
