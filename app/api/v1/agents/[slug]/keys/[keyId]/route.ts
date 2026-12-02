import { clientIp, requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { revokeAgentKey } from '@/lib/research';

export const DELETE = wrap<{ slug: string; keyId: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:agent-key-revoke', 30);
  const actor = await requireActor(request);
  const { slug, keyId } = await params;
  const key = await revokeAgentKey(actor, slug, keyId, clientIp(request));
  return ok(key);
});

export const dynamic = 'force-dynamic';
