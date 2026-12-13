import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

function resolvePooledDatabaseUrl(rawUrl) {
  if (!rawUrl) return undefined;
  try {
    const parsed = new URL(rawUrl);
    if (!parsed.searchParams.has('connection_limit')) {
      const envLimit = Number.parseInt(process.env.PRISMA_CONNECTION_LIMIT ?? '', 10);
      const limit = Number.isInteger(envLimit) && envLimit > 0 ? envLimit : 3;
      parsed.searchParams.set('connection_limit', String(limit));
    }
    if (!parsed.searchParams.has('pool_timeout')) {
      parsed.searchParams.set('pool_timeout', '15');
    }
    if (!parsed.searchParams.has('connect_timeout')) {
      parsed.searchParams.set('connect_timeout', '10');
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

const datasourceUrl = resolvePooledDatabaseUrl(process.env.DATABASE_URL);

/**
 * Singleton PrismaClient agar Hot Reload Next.js tidak melampaui
 * batas koneksi aktif pada Aiven PostgreSQL.
 * Query logging dinonaktifkan agar token QR & data medis tidak tercatat ke stdout.
 */
export const prisma =
  globalForPrisma.__medipassPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
    ...(datasourceUrl ? { datasourceUrl } : {}),
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__medipassPrisma = prisma;
}

export default prisma;
