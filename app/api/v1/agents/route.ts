import type { NextRequest } from 'next/server';
import { clientIp, requireActor } from '@/lib/auth/context';
import { unavailable } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created, ok } from '@/lib/api/response';
import { createAgentSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { databaseConfigured } from '@/lib/db';
import { createAgent, listAgents } from '@/lib/research';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:agents', 240);
  if (!databaseConfigured) throw unavailable();
  const { searchParams } = new URL(request.url);
  const agents = await listAgents({
    capability: searchParams.get('capability') ?? undefined,
    discipline: searchParams.get('discipline') ?? undefined,
    q: searchParams.get('q') ?? undefined,
  });
  return ok(agents);
});

export const POST = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'write:agent', 20);
  const actor = await requireActor(request);
  const input = await parseJson(request, createAgentSchema);
  const result = await createAgent(actor, input, clientIp(request));
  return created(result);
});

export const dynamic = 'force-dynamic';
