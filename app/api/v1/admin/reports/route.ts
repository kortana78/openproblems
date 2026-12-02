import type { NextRequest } from 'next/server';
import { requireActor, requireRole } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getDb } from '@/lib/db';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:reports', 120);
  const actor = await requireActor(request);
  requireRole(actor, ['ADMIN']);
  const reports = await getDb().report.findMany({
    where: { status: 'OPEN' },
    include: { reporter: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return ok(
    reports.map((report) => ({
      ...report,
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
    })),
  );
});

export const dynamic = 'force-dynamic';
