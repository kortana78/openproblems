import type { Metadata } from 'next';
import Watchlist from '@/components/Watchlist';

export const metadata: Metadata = {
  title: 'Followed problems',
  description: 'A private list of problems you follow, stored in your browser.',
  robots: { index: false, follow: false },
};

export default function WatchlistPage() {
  return <Watchlist />;
}
