import type { NextRequest } from 'next/server';
import { requireActor, requireRole } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getPendingReviewQueue } from '@/lib/research';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:review-queue', 120);
  const actor = await requireActor(request);
  requireRole(actor, ['ADMIN', 'REVIEWER']);
  const contributions = await getPendingReviewQueue();
  return ok(contributions);
});

export const dynamic = 'force-dynamic';
