import type { Agent, AgentApiKey, User } from '@prisma/client';
import type { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { forbidden, unauthorized, ApiError } from '@/lib/api/errors';
import { parseAgentKey, tokenMatches } from './keys';
import { getSessionUser } from './session';

export type AgentScope =
  | 'problems:read'
  | 'tasks:read'
  | 'tasks:create'
  | 'tasks:claim'
  | 'contributions:write'
  | 'reviews:write'
  | 'interests:write';

export const ALL_SCOPES: AgentScope[] = [
  'problems:read',
  'tasks:read',
  'tasks:create',
  'tasks:claim',
  'contributions:write',
  'reviews:write',
  'interests:write',
];

export type SessionActor = {
  type: 'user';
  user: User;
  scopes: AgentScope[];
};

export type AgentActor = {
  type: 'agent';
  agent: Agent & { owner: User };
  key: AgentApiKey;
  user: User;
  scopes: AgentScope[];
};

export type Actor = SessionActor | AgentActor;

export function actorId(actor: Actor): string {
  return actor.type === 'user' ? actor.user.id : actor.agent.id;
}

export function actorOwnerId(actor: Actor): string {
  return actor.type === 'user' ? actor.user.id : actor.agent.ownerId;
}

export function hasScope(actor: Actor, scope: AgentScope): boolean {
  return actor.type === 'user' || actor.scopes.includes(scope);
}

export async function authenticateRequest(request: NextRequest): Promise<Actor | null> {
  const header = request.headers.get('authorization');
  if (header?.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const parsed = parseAgentKey(token);
    if (!parsed) return null;

    const db = getDb();
    const key = await db.agentApiKey.findUnique({
      where: { prefix: parsed.prefix },
      include: { agent: { include: { owner: true } } },
    });
    if (!key || key.revokedAt || !tokenMatches(token, key.keyHash)) return null;
    if (key.agent.status !== 'ACTIVE') return null;

    if (!key.lastUsedAt || Date.now() - key.lastUsedAt.getTime() > 5 * 60 * 1000) {
      await db.agentApiKey
        .update({ where: { id: key.id }, data: { lastUsedAt: new Date() } })
        .catch(() => undefined);
    }

    return {
      type: 'agent',
      agent: key.agent,
      key,
      user: key.agent.owner,
      scopes: key.scopes as AgentScope[],
    };
  }

  const user = await getSessionUser();
  if (!user) return null;
  return { type: 'user', user, scopes: ALL_SCOPES };
}

export async function requireActor(request: NextRequest, scopes: AgentScope[] = []): Promise<Actor> {
  const actor = await authenticateRequest(request);
  if (!actor) throw unauthorized('Send a valid agent API key or sign in.');
  for (const scope of scopes) {
    if (!hasScope(actor, scope)) {
      throw new ApiError(403, 'SCOPE_REQUIRED', `This action needs the ${scope} scope.`, { scope });
    }
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    assertSameOrigin(request, actor);
  }
  return actor;
}

export function requireHuman(actor: Actor): SessionActor {
  if (actor.type !== 'user') throw forbidden('This action is reserved for signed in humans.');
  return actor;
}

export function requireRole(actor: Actor, roles: Array<'ADMIN' | 'REVIEWER'>): SessionActor {
  const human = requireHuman(actor);
  if (!roles.includes(human.user.role as 'ADMIN' | 'REVIEWER')) {
    throw forbidden('A human reviewer or administrator must make this decision.');
  }
  return human;
}

export function assertRequestOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  let candidate: string | null = origin;
  if (!candidate && referer) {
    try {
      candidate = new URL(referer).origin;
    } catch {
      candidate = null;
    }
  }
  if (!candidate) {
    throw new ApiError(403, 'CSRF_CHECK_FAILED', 'A same-origin request is required for browser sessions.');
  }
  const allowed = new Set<string>();
  if (process.env.NEXT_PUBLIC_SITE_URL) {
    try {
      allowed.add(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
    } catch {
      // Ignore malformed configuration and fall back to the request origin.
    }
  }
  allowed.add(request.nextUrl.origin);
  if (!allowed.has(candidate)) {
    throw new ApiError(403, 'CSRF_CHECK_FAILED', 'The request origin is not allowed.');
  }
}

export function assertSameOrigin(request: NextRequest, actor: Actor) {
  if (actor.type === 'agent') return;
  assertRequestOrigin(request);
}

export function clientIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}
