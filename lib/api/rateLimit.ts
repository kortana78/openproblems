import type { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { tooManyRequests } from './errors';

export type RateLimitResult = {
  limit: number;
  remaining: number;
  reset: number;
};

/**
 * Fixed window rate limiting in Postgres. It is intentionally simple and
 * transactional so that limits hold across serverless instances.
 */
export async function enforceRateLimit(
  request: NextRequest,
  bucket: string,
  limit: number,
  windowSeconds = 60,
): Promise<RateLimitResult> {
  const now = Date.now();
  const windowMs = windowSeconds * 1000;
  const windowStart = new Date(Math.floor(now / windowMs) * windowMs);
  const reset = Math.floor((windowStart.getTime() + windowMs) / 1000);

  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown';
  const key = `${bucket}:${ip}`;

  try {
    const db = getDb();
    const rows = await db.$queryRaw<Array<{ count: number }>>`
      INSERT INTO "RateLimit" ("key", "windowStart", "count")
      VALUES (${key}, ${windowStart}, 1)
      ON CONFLICT ("key", "windowStart")
      DO UPDATE SET "count" = "RateLimit"."count" + 1
      RETURNING "count"
    `;
    const count = Number(rows[0]?.count ?? 1);
    if (count > limit) {
      throw tooManyRequests('Too many requests. Try again shortly.', { retryAfter: reset - Math.floor(now / 1000) });
    }
    return { limit, remaining: Math.max(0, limit - count), reset };
  } catch (error) {
    if (error instanceof Error && error.name === 'ApiError') throw error;
    // If the database is unavailable, let the request continue. The route will
    // fail with a clearer 503 if it needs the database.
    console.error('Rate limit unavailable', error);
    return { limit, remaining: limit, reset };
  }
}

export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    'X-RateLimit-Limit': String(result.limit),
    'X-RateLimit-Remaining': String(result.remaining),
    'X-RateLimit-Reset': String(result.reset),
  };
}
