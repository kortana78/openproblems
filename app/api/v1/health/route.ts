import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { databaseConfigured } from '@/lib/db';

export const GET = wrap(async () => {
  return ok({
    status: 'ok',
    apiVersion: 'v1',
    databaseConfigured,
    timestamp: new Date().toISOString(),
  });
});

export const dynamic = 'force-dynamic';
