import { getProblem } from '@/lib/problems';
import { notFound } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getWorkspace } from '@/lib/research';

export const GET = wrap<{ slug: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'read:problem', 240);
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) throw notFound('Problem not found.');
  const workspace = await getWorkspace(slug);
  return ok({
    problem,
    workspace: {
      configured: workspace.configured,
      stats: workspace.stats,
      tasks: workspace.tasks,
      contributions: workspace.contributions,
      participants: workspace.participants,
      activity: workspace.activity,
    },
  });
});

export const dynamic = 'force-dynamic';
