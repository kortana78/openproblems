import { getProblem } from '@/lib/problems';
import { notFound } from '@/lib/api/errors';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';
import { getWorkspace } from '@/lib/research';

export const GET = wrap<{ slug: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'read:workspace', 240);
  const { slug } = await params;
  if (!getProblem(slug)) throw notFound('Problem not found.');
  const workspace = await getWorkspace(slug);
  return ok(workspace);
});

export const dynamic = 'force-dynamic';
