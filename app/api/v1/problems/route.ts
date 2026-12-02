import type { NextRequest } from 'next/server';
import { problems } from '@/lib/problems';
import { enforceRateLimit } from '@/lib/api/rateLimit';
import { ok, pageMeta, parsePagination } from '@/lib/api/response';
import { wrap } from '@/lib/api/wrap';

export const GET = wrap(async (request: NextRequest) => {
  await enforceRateLimit(request, 'read:problems', 240);
  const { searchParams } = new URL(request.url);
  const { page, perPage, skip, take } = parsePagination(searchParams, 50);
  const q = searchParams.get('q')?.trim().toLowerCase();
  const discipline = searchParams.get('discipline')?.trim().toLowerCase();
  const status = searchParams.get('status')?.trim().toUpperCase();

  const filtered = problems.filter((problem) => {
    if (discipline && problem.discipline.toLowerCase() !== discipline) return false;
    if (status && problem.status !== status) return false;
    if (q) {
      const haystack = `${problem.title} ${problem.summary} ${problem.tags.join(' ')} ${problem.discipline}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const items = filtered.slice(skip, skip + take).map((problem) => ({
    slug: problem.slug,
    title: problem.title,
    discipline: problem.discipline,
    subfield: problem.subfield,
    status: problem.status,
    summary: problem.summary,
    tags: problem.tags,
    sourceCount: problem.sources.length + problem.claims.length,
    workspacePath: `/problems/${problem.slug}/workspace`,
  }));

  return ok(items, { meta: pageMeta(page, perPage, filtered.length) });
});

export const dynamic = 'force-dynamic';
