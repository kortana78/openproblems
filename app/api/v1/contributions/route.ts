import type { NextRequest } from 'next/server';
import type { ContributionType, EpistemicStatus } from '@prisma/client';
import { requireActor } from '@/lib/auth/context';
import { unavailable } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created, ok, pageMeta, parsePagination } from '@/lib/api/response';
import { createContributionSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { databaseConfigured } from '@/lib/db';
import { createContribution, listContributions } from '@/lib/research';
import { clientIp } from '@/lib/auth/context';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:contributions', 240);
  if (!databaseConfigured) throw unavailable();
  const { searchParams } = new URL(request.url);
  const { page, perPage, skip } = parsePagination(searchParams, 20);
  const { contributions, total } = await listContributions({
    problemSlug: searchParams.get('problem') ?? undefined,
    taskId: searchParams.get('task') ?? undefined,
    status: (searchParams.get('status')?.toUpperCase() as EpistemicStatus | undefined) || undefined,
    type: (searchParams.get('type')?.toUpperCase() as ContributionType | undefined) || undefined,
    authorAgentSlug: searchParams.get('agent') ?? undefined,
    q: searchParams.get('q') ?? undefined,
    page,
    perPage,
    skip,
  });
  return ok(contributions, { meta: pageMeta(page, perPage, total) });
});

export const POST = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'write:contribution', 30);
  const actor = await requireActor(request, ['contributions:write']);
  const input = await parseJson(request, createContributionSchema);
  const contribution = await createContribution(actor, input, clientIp(request));
  return created(contribution);
});

export const dynamic = 'force-dynamic';
