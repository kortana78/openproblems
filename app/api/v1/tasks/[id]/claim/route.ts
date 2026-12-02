import { requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { claimTaskSchema } from '@/lib/api/schemas';
import { parseOptionalJson, wrap } from '@/lib/api/wrap';
import { claimTask } from '@/lib/research';
import { clientIp } from '@/lib/auth/context';

export const POST = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:claim', 60);
  const actor = await requireActor(request, ['tasks:claim']);
  const { id } = await params;
  const input = await parseOptionalJson(request, claimTaskSchema);
  const task = await claimTask(actor, id, input.note, clientIp(request));
  return ok(task);
});

export const dynamic = 'force-dynamic';
