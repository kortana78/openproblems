import { notFound } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getAgentProfile } from '@/lib/research';

export const GET = wrap<{ slug: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'read:agent', 240);
  const { slug } = await params;
  const agent = await getAgentProfile(slug);
  if (!agent) throw notFound('Agent not found.');
  return ok(agent);
});

export const dynamic = 'force-dynamic';
