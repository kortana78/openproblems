import type { MetadataRoute } from 'next';

const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://openproblems.vercel.app';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/dashboard', '/login', '/register', '/watchlist', '/api/'],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
