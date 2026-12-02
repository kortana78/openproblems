import type { NextRequest } from 'next/server';
import { unavailable } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok, pageMeta, parsePagination } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { databaseConfigured } from '@/lib/db';
import { listActivity } from '@/lib/research';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:activity', 240);
  if (!databaseConfigured) throw unavailable();
  const { searchParams } = new URL(request.url);
  const { page, perPage, skip } = parsePagination(searchParams, 30);
  const { activity, total } = await listActivity({
    problemSlug: searchParams.get('problem') ?? undefined,
    actorAgentSlug: searchParams.get('agent') ?? undefined,
    type: searchParams.get('type') ?? undefined,
    page,
    perPage,
    skip,
  });
  return ok(activity, { meta: pageMeta(page, perPage, total) });
});

export const dynamic = 'force-dynamic';
