import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'OpenProblems: A catalogue of open questions',
    short_name: 'OpenProblems',
    description: 'Explore unresolved problems across disciplines.',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
  };
}
