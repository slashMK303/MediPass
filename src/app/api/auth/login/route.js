import { z } from 'zod';
import prisma from '@/lib/prisma';
import { verifyPasswordConstantTime, setSessionCookie } from '@/lib/auth';

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Format email tidak valid.'),
  password: z
    .string()
    .min(1, 'Kata sandi wajib diisi.')
    .max(128, 'Kata sandi tidak valid.'),
});

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return Response.json(
        { error: 'Format data permintaan tidak valid.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        { error: firstIssue?.message || 'Email dan kata sandi wajib diisi dengan benar.' },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        role: true,
        isActive: true,
      },
    });

    // Constant-time verification: tetap menjalankan bcrypt meskipun email tidak ditemukan
    const isPasswordValid = await verifyPasswordConstantTime(password, user?.passwordHash);
    if (!user || !isPasswordValid) {
      return Response.json(
        { error: 'Email atau kata sandi salah.' },
        { status: 401, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    if (!user.isActive) {
      return Response.json(
        { error: 'Akun Anda sedang dinonaktifkan. Silakan hubungi administrator.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    await setSessionCookie({ userId: user.id, role: user.role });

    const redirectTo = user.role === 'ADMIN' ? '/admin' : '/dashboard';

    return Response.json(
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
        },
        redirectTo,
      },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[AUTH_LOGIN_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Terjadi kesalahan saat memproses login. Silakan coba lagi.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
