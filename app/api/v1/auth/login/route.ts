import type { NextRequest } from 'next/server';
import { ALL_SCOPES, assertRequestOrigin, clientIp, type Actor } from '@/lib/auth/context';
import { verifyPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';
import { unauthorized, unavailable } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { loginSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { databaseConfigured, getDb } from '@/lib/db';
import { audit } from '@/lib/research';
import { publicUser } from '@/lib/auth/publicUser';

export const POST = wrap(async (request: NextRequest) => {
  assertRequestOrigin(request);
  await enforceRateLimit(request, 'auth:login', 10);
  if (!databaseConfigured) throw unavailable();
  const input = await parseJson(request, loginSchema);
  const db = getDb();
  const user = await db.user.findUnique({ where: { email: input.email } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw unauthorized('Email or password is incorrect.');
  }
  const actor: Actor = { type: 'user', user, scopes: ALL_SCOPES };
  await createSession(user.id, request);
  await audit(db, actor, 'auth.login', 'User', user.id, undefined, clientIp(request));
  return ok({ user: publicUser(user) });
});

export const dynamic = 'force-dynamic';
