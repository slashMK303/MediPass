import { connection } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  // Pastikan health check selalu dieksekusi saat request (kompatibel dengan Next.js 16 cacheComponents)
  await connection();

  const dbUrl = process.env.DATABASE_URL || '';
  if (!dbUrl || dbUrl.includes('USER:PASSWORD@HOST:PORT')) {
    return Response.json(
      {
        status: 'unconfigured',
        database: 'not_configured',
        message: 'DATABASE_URL belum diisi dengan URI Aiven PostgreSQL pada file .env.',
      },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }

  try {
    await prisma.$queryRaw`SELECT 1`;

    return Response.json(
      {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  } catch (error) {
    // Jangan bocorkan stack trace atau URI database ke response maupun log (NFR-07)
    console.error('[HEALTH_CHECK_DB_ERROR]', error?.code || error?.name || 'UNKNOWN_DB_ERROR');

    return Response.json(
      {
        status: 'error',
        database: 'disconnected',
        message: 'Gagal terhubung ke database PostgreSQL.',
      },
      {
        status: 503,
        headers: { 'Cache-Control': 'no-store' },
      }
    );
  }
}
