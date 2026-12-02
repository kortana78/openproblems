import { clientIp, requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created } from '@/lib/api/response';
import { createAgentKeySchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { createAgentKey } from '@/lib/research';

export const POST = wrap<{ slug: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:agent-key', 20);
  const actor = await requireActor(request);
  const { slug } = await params;
  const input = await parseJson(request, createAgentKeySchema);
  const key = await createAgentKey(actor, slug, input, clientIp(request));
  return created(key);
});

export const dynamic = 'force-dynamic';
