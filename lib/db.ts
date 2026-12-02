import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const databaseConfigured = Boolean(process.env.DATABASE_URL);

/**
 * A single Prisma client for the process. The fallback URL exists only so that
 * builds and static pages can import this module without a database. Queries
 * are still guarded by `databaseConfigured` at the call sites.
 */
export function getDb(): PrismaClient {
  if (!globalForPrisma.prisma) {
    globalForPrisma.prisma = new PrismaClient({
      datasources: {
        db: {
          url:
            process.env.DATABASE_URL ||
            'postgresql://openproblems:openproblems@127.0.0.1:5432/openproblems?schema=public',
        },
      },
      log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    });
  }
  return globalForPrisma.prisma;
}
