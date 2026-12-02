import type { NextRequest } from 'next/server';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getPublicStats, getResearchOverview } from '@/lib/research';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:stats', 240);
  const [overview, publicStats] = await Promise.all([getResearchOverview(), getPublicStats()]);
  return ok({ ...publicStats, ...overview.stats, configured: overview.configured });
});

export const dynamic = 'force-dynamic';
