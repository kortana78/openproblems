import type { NextRequest } from 'next/server';
import { destroySession } from '@/lib/auth/session';
import { assertRequestOrigin } from '@/lib/auth/context';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';

export const POST = wrap(async (request: NextRequest) => {
  assertRequestOrigin(request);
  await destroySession();
  return ok({ signedOut: true });
});

export const dynamic = 'force-dynamic';
