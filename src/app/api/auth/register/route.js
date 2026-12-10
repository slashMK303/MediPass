import { z } from 'zod';
import prisma from '@/lib/prisma';
import { hashPassword, setSessionCookie } from '@/lib/auth';
import { getDefaultQrFieldSettings } from '@/lib/qr';

const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Nama lengkap minimal 2 karakter.')
    .max(100, 'Nama lengkap maksimal 100 karakter.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Format email tidak valid.')
    .max(255, 'Email terlalu panjang.'),
  password: z
    .string()
    .min(8, 'Kata sandi minimal 8 karakter.')
    .max(128, 'Kata sandi maksimal 128 karakter.'),
});

function buildFieldErrors(issues = []) {
  const fieldErrors = {};
  for (const issue of issues) {
    const key = issue.path?.[0];
    if (typeof key === 'string' && !fieldErrors[key]) {
      fieldErrors[key] = [issue.message];
    }
  }
  return fieldErrors;
}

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

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0];
      return Response.json(
        {
          error: firstIssue?.message || 'Data registrasi tidak valid.',
          fieldErrors: buildFieldErrors(parsed.error.issues),
        },
        { status: 400, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const { fullName, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      return Response.json(
        { error: 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.' },
        { status: 409, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'USER',
        isActive: true,
        profile: {
          create: {
            fullName,
          },
        },
        qrFieldSettings: {
          create: getDefaultQrFieldSettings(),
        },
      },
      select: {
        id: true,
        email: true,
        role: true,
        profile: {
          select: {
            fullName: true,
          },
        },
      },
    });

    await setSessionCookie({ userId: user.id, role: user.role });

    return Response.json(
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          fullName: user.profile?.fullName ?? fullName,
        },
        redirectTo: '/dashboard',
      },
      { status: 201, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    if (error?.code === 'P2002') {
      return Response.json(
        { error: 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.' },
        { status: 409, headers: { 'Cache-Control': 'no-store' } }
      );
    }

    console.error('[AUTH_REGISTER_ERROR]', error?.code || error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Terjadi kesalahan saat memproses registrasi. Silakan coba lagi.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
