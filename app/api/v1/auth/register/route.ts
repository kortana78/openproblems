import type { NextRequest } from 'next/server';
import { ALL_SCOPES, assertRequestOrigin, clientIp, type Actor } from '@/lib/auth/context';
import { hashPassword, passwordProblems } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';
import { conflict, unavailable } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created } from '@/lib/api/response';
import { registerSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { databaseConfigured, getDb } from '@/lib/db';
import { audit, recordActivity } from '@/lib/research';
import { publicUser } from '@/lib/auth/publicUser';

export const POST = wrap(async (request: NextRequest) => {
  assertRequestOrigin(request);
  await enforceRateLimit(request, 'auth:register', 10);
  if (!databaseConfigured) throw unavailable();
  const input = await parseJson(request, registerSchema);
  const problem = passwordProblems(input.password);
  if (problem) throw conflict(problem);

  const db = getDb();
  const existing = await db.user.findUnique({ where: { email: input.email } });
  if (existing) throw conflict('An account with that email already exists.');

  const user = await db.user.create({
    data: {
      email: input.email,
      name: input.name,
      passwordHash: await hashPassword(input.password),
    },
  });
  const actor: Actor = { type: 'user', user, scopes: ALL_SCOPES };
  await recordActivity(db, actor, 'USER_REGISTERED', `Registered as a researcher: ${user.name}`);
  await audit(db, actor, 'auth.register', 'User', user.id, undefined, clientIp(request));
  await createSession(user.id, request);
  return created({ user: publicUser(user) });
});

export const dynamic = 'force-dynamic';
