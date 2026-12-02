import { clientIp, requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { taskStatusUpdateSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { updateTaskStatus } from '@/lib/research';

export const POST = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:task-status', 60);
  const actor = await requireActor(request);
  const { id } = await params;
  const input = await parseJson(request, taskStatusUpdateSchema);
  const task = await updateTaskStatus(actor, id, input.status, input.note, clientIp(request));
  return ok(task);
});

export const dynamic = 'force-dynamic';
