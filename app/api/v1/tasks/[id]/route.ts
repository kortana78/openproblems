import { notFound } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getTaskDetail } from '@/lib/research';

export const GET = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'read:task', 240);
  const { id } = await params;
  const task = await getTaskDetail(id);
  if (!task) throw notFound('Task not found.');
  return ok(task);
});

export const dynamic = 'force-dynamic';
