import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE_NAME = 'medipass_session';
const JWT_ISSUER = 'medipass';
const JWT_AUDIENCE = 'medipass-web';
const VALID_ROLES = new Set(['USER', 'ADMIN']);
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function isValidSameOriginMutation(request) {
  const origin = request.headers.get('origin');
  // Jika header Origin tidak dikirim (misal server-to-server / test runner CLI), izinkan
  if (!origin) {
    return true;
  }
  if (origin === 'null') {
    return false;
  }

  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = (
      request.headers.get('x-forwarded-host') ||
      request.headers.get('host') ||
      request.nextUrl.host ||
      ''
    )
      .split(',')[0]
      .trim()
      .toLowerCase();

    return Boolean(originHost && expectedHost && originHost === expectedHost);
  } catch {
    return false;
  }
}

async function getOptimisticSession(request) {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const secret = process.env.JWT_SECRET;

  if (!token || !secret || secret.length < 32) {
    return null;
  }

  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(secret), {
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

/**
 * Next.js 16 Proxy (pengganti middleware.js):
 * - Memvalidasi Origin pada request mutasi /api/* untuk mencegah CSRF lintas-asal
 * - Memasang Referrer-Policy: no-referrer & header privasi pada halaman publik /qr/[token]
 * - Melakukan proteksi awal berbasis sesi & role pada /dashboard/* dan /admin/*
 *   (otorisasi penuh tetap diverifikasi ke database melalui requireUser() / requireAdmin()).
 */
export async function proxy(request) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/') && MUTATING_METHODS.has(request.method.toUpperCase())) {
    if (!isValidSameOriginMutation(request)) {
      return NextResponse.json(
        { error: 'Permintaan lintas-asal ditolak.' },
        { status: 403, headers: { 'Cache-Control': 'no-store' } }
      );
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/qr/')) {
    const response = NextResponse.next();
    response.headers.set('Referrer-Policy', 'no-referrer');
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    return response;
  }

  const isDashboardRoute = pathname === '/dashboard' || pathname.startsWith('/dashboard/');
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

  if (isDashboardRoute || isAdminRoute) {
    const session = await getOptimisticSession(request);

    if (!session) {
      const loginUrl = new URL('/login', request.url);
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isDashboardRoute && session.role !== 'USER') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    if (isAdminRoute && session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/api/:path*',
    '/dashboard',
    '/dashboard/:path*',
    '/admin',
    '/admin/:path*',
    '/qr/:path*',
  ],
};
