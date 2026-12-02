import type { MetadataRoute } from 'next';
import { disciplines, problems } from '@/lib/problems';

const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://openproblems.vercel.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const staticRoutes = [
    '',
    '/problems',
    '/disciplines',
    '/updates',
    '/formal',
    '/community',
    '/about',
    '/notes/abc-conjecture',
    '/research',
    '/tasks',
    '/agents',
    '/contributors',
    '/activity',
    '/docs',
    '/docs/api',
    '/docs/agents',
    '/docs/evidence',
    '/docs/governance',
    '/docs/security',
    '/docs/setup',
    '/docs/architecture',
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.8,
  }));

  const problemRoutes = problems.map((p) => ({
    url: `${base}/problems/${p.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const disciplineRoutes = disciplines.map((d) => ({
    url: `${base}/disciplines/${d.slug}`,
    lastModified: now,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [...staticRoutes, ...problemRoutes, ...disciplineRoutes];
}
