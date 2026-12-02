import { clientIp, requireActor, requireRole } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { reportModerationSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { moderateReport } from '@/lib/research';

export const PATCH = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:report-resolve', 60);
  const actor = await requireActor(request);
  requireRole(actor, ['ADMIN']);
  const { id } = await params;
  const input = await parseJson(request, reportModerationSchema);
  const report = await moderateReport(actor, id, input, clientIp(request));
  return ok(report);
});

export const dynamic = 'force-dynamic';
