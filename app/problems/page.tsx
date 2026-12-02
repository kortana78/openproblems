import type { Metadata } from 'next';
import Catalogue from '@/components/Catalogue';
import { socialMetadata } from '@/lib/social';

const description = 'Search and filter the OpenProblems catalogue by discipline, status and keyword.';

export const metadata: Metadata = {
  title: 'Catalogue',
  description,
  alternates: { canonical: '/problems' },
  ...socialMetadata({ title: 'Catalogue', description, path: '/problems' }),
};

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export default async function ProblemsPage({ searchParams }: Props) {
  const params = await searchParams;
  const raw = params.q;
  const initialQuery = Array.isArray(raw) ? raw[0] ?? '' : raw ?? '';
  return <Catalogue initialQuery={initialQuery} />;
}
