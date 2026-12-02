'use client';

import { useEffect, useState } from 'react';
import { problems } from '@/lib/problems';
import ProblemCard from './ProblemCard';
import { readFollows } from './FollowButton';

export default function Watchlist() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => setSlugs(readFollows());
    sync();
    setReady(true);
    window.addEventListener('follows-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('follows-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const followed = problems.filter((p) => slugs.includes(p.slug));

  return (
    <main className="container">
      <div className="page-head">
        <div className="eyebrow">Your list</div>
        <h1 className="display">Followed problems</h1>
        <p className="lead narrow">
          Problems you follow are saved in this browser only. Nothing is sent to a server.
        </p>
      </div>

      {!ready ? (
        <p className="muted" style={{ marginTop: 30 }}>Loading...</p>
      ) : followed.length > 0 ? (
        <>
          <p className="result-count"><strong>{followed.length}</strong> followed {followed.length === 1 ? 'problem' : 'problems'}</p>
          <div className="grid-cards" style={{ paddingBottom: 20 }}>
            {followed.map((p) => <ProblemCard problem={p} key={p.slug} />)}
          </div>
        </>
      ) : (
        <div className="card empty" style={{ marginTop: 30 }}>
          <h3>Nothing followed yet</h3>
          <p className="muted">Use the Follow button on any problem card to add it here.</p>
          <a className="btn btn-secondary" href="/problems">Browse the catalogue</a>
        </div>
      )}
    </main>
  );
}
