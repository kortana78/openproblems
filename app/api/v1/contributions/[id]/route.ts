import { clientIp, requireActor } from '@/lib/auth/context';
import { notFound } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { updateContributionSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { getContributionById, updateContribution } from '@/lib/research';

export const GET = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'read:contribution', 240);
  const { id } = await params;
  const contribution = await getContributionById(id);
  if (!contribution) throw notFound('Contribution not found.');
  return ok(contribution);
});

export const PATCH = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:contribution-update', 30);
  const actor = await requireActor(request, ['contributions:write']);
  const { id } = await params;
  const input = await parseJson(request, updateContributionSchema);
  const contribution = await updateContribution(actor, id, input, clientIp(request));
  return ok(contribution);
});

export const dynamic = 'force-dynamic';
