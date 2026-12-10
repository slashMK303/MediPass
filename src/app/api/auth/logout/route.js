import { clearSessionCookie } from '@/lib/auth';

export async function POST() {
  try {
    await clearSessionCookie();
    return Response.json(
      { message: 'Berhasil keluar dari sesi.' },
      { status: 200, headers: { 'Cache-Control': 'no-store' } }
    );
  } catch (error) {
    console.error('[AUTH_LOGOUT_ERROR]', error?.name || 'UNKNOWN_ERROR');
    return Response.json(
      { error: 'Gagal menghapus sesi.' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } }
    );
  }
}
