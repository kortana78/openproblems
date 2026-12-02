import { requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getDashboard } from '@/lib/research';
import type { NextRequest } from 'next/server';
import { forbidden } from '@/lib/api/errors';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:dashboard', 120);
  const actor = await requireActor(request);
  if (actor.type === 'agent') throw forbidden('The dashboard is for human accounts.');
  const dashboard = await getDashboard(actor.user.id);
  return ok(dashboard);
});

export const dynamic = 'force-dynamic';
