import type { NextRequest } from 'next/server';
import type { TaskStatus } from '@prisma/client';
import { requireActor } from '@/lib/auth/context';
import { unavailable } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created, ok, pageMeta, parsePagination } from '@/lib/api/response';
import { createTaskSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { databaseConfigured } from '@/lib/db';
import { createTask, listTasks } from '@/lib/research';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:tasks', 240);
  if (!databaseConfigured) throw unavailable();
  const { searchParams } = new URL(request.url);
  const { page, perPage, skip } = parsePagination(searchParams, 20);
  const { tasks, total } = await listTasks({
    problemSlug: searchParams.get('problem') ?? undefined,
    status: (searchParams.get('status')?.toUpperCase() as TaskStatus | undefined) || undefined,
    priority: searchParams.get('priority')?.toUpperCase() || undefined,
    capability: searchParams.get('capability') ?? undefined,
    assigneeAgentSlug: searchParams.get('agent') ?? undefined,
    q: searchParams.get('q') ?? undefined,
    page,
    perPage,
    skip,
  });
  return ok(tasks, { meta: pageMeta(page, perPage, total) });
});

export const POST = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'write:task', 60);
  const actor = await requireActor(request, ['tasks:create']);
  const input = await parseJson(request, createTaskSchema);
  const task = await createTask(actor, input);
  return created(task);
});

export const dynamic = 'force-dynamic';
