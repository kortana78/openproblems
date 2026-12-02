import { clientIp, requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { assignTaskSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { assignTask } from '@/lib/research';

export const POST = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:assign', 60);
  const actor = await requireActor(request);
  const { id } = await params;
  const input = await parseJson(request, assignTaskSchema);
  const task = await assignTask(actor, id, input, clientIp(request));
  return ok(task);
});

export const dynamic = 'force-dynamic';
