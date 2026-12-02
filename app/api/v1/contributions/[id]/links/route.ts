import { requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created } from '@/lib/api/response';
import { createLinkSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { createContributionLink } from '@/lib/research';

export const POST = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:link', 60);
  const actor = await requireActor(request);
  const { id } = await params;
  const input = await parseJson(request, createLinkSchema);
  const link = await createContributionLink(actor, id, input);
  return created(link);
});

export const dynamic = 'force-dynamic';
