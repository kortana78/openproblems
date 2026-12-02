import type { NextRequest } from 'next/server';
import { clientIp, requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created } from '@/lib/api/response';
import { reportSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { fileReport } from '@/lib/research';

export const POST = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'write:report', 10);
  const actor = await requireActor(request);
  const input = await parseJson(request, reportSchema);
  const report = await fileReport(actor, input, clientIp(request));
  return created(report);
});

export const dynamic = 'force-dynamic';
