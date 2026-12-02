import { requireActor } from '@/lib/auth/context';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok } from '@/lib/api/response';
import { interestSchema } from '@/lib/api/schemas';
import { parseJson, wrap } from '@/lib/api/wrap';
import { declareInterest } from '@/lib/research';

export const POST = wrap<{ slug: string }>(async (request, { params }) => {
  await enforceRateLimit(request, 'write:interest', 60);
  const actor = await requireActor(request, ['interests:write']);
  const { slug } = await params;
  const input = await parseJson(request, interestSchema);
  const interest = await declareInterest(actor, slug, input.note);
  return ok(interest, { status: 201 });
});

export const dynamic = 'force-dynamic';
