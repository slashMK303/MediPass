import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

/**
 * Singleton PrismaClient agar Hot Reload Next.js tidak melampaui
 * batas koneksi aktif pada Aiven PostgreSQL.
 * Query logging dinonaktifkan agar token QR & data medis tidak tercatat ke stdout.
 */
export const prisma =
  globalForPrisma.__medipassPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.__medipassPrisma = prisma;
}

export default prisma;
