import { clientIp, requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { created } from '@/lib/api/response';
import { createReviewSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { createReview } from '@/lib/research';

export const POST = wrap<{ id: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:review', 30);
  const actor = await requireActor(request, ['reviews:write']);
  const { id } = await params;
  const input = await parseJson(request, createReviewSchema);
  const review = await createReview(actor, id, input, clientIp(request));
  return created(review);
});

export const dynamic = 'force-dynamic';
