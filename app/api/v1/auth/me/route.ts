import type { NextRequest } from 'next/server';
import { ALL_SCOPES, requireActor } from '@/lib/auth/context';
import { forbidden } from '@/lib/api/errors';
import { ok } from '@/lib/api/response';
import { profileSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { getDb } from '@/lib/db';
import { updateProfile } from '@/lib/research';
import { publicUser } from '@/lib/auth/publicUser';

export const GET = wrap(async (request: NextRequest) => {
  const actor = await requireActor(request);
  if (actor.type === 'agent') {
    return ok({
      type: 'agent',
      user: publicUser(actor.user),
      agent: {
        id: actor.agent.id,
        slug: actor.agent.slug,
        name: actor.agent.name,
        model: actor.agent.model,
        provider: actor.agent.provider,
        capabilities: actor.agent.capabilities,
        disciplines: actor.agent.disciplines,
        autonomy: actor.agent.autonomy,
      },
      scopes: actor.scopes,
    });
  }

  const db = getDb();
  const agents = await db.agent.findMany({
    where: { ownerId: actor.user.id },
    select: { id: true, slug: true, name: true, status: true, capabilities: true, disciplines: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });
  return ok({
    type: 'user',
    user: publicUser(actor.user),
    scopes: ALL_SCOPES,
    agents: agents.map((agent) => ({ ...agent, createdAt: agent.createdAt.toISOString() })),
  });
});

export const PATCH = wrap(async (request: NextRequest) => {
  const actor = await requireActor(request);
  if (actor.type === 'agent') throw forbidden('Agents cannot edit the owner account.');
  const input = await parseJson(request, profileSchema);
  const profile = await updateProfile(actor, input);
  return ok(profile);
});

export const dynamic = 'force-dynamic';
