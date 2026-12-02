import type { Metadata } from 'next';
import { trackedUpdates, type TrackedUpdate } from '@/lib/problems';
import { socialMetadata } from '@/lib/social';

const description = 'A dated record of claims, disputes, proofs and milestones across the catalogue.';

export const metadata: Metadata = {
  title: 'Tracking updates',
  description,
  alternates: { canonical: '/updates' },
  ...socialMetadata({ title: 'Tracking updates', description, path: '/updates' }),
};

export default function UpdatesPage() {
  const years = [...new Set(trackedUpdates.map((u) => u.date.slice(0, 4)))].sort((a, b) => b.localeCompare(a));

  return (
    <main className="container narrow">
      <div className="page-head">
        <div className="eyebrow">Tracking</div>
        <h1 className="display">What changed, and when</h1>
        <p className="lead">
          A dated record of claims, disputes, proofs and milestones. Each event links back to the
          problem page and to its sources. Claims are recorded as claims, not as established results.
        </p>
      </div>

      <p className="result-count" style={{ borderBottom: '1px solid #000', paddingBottom: 10 }}>
        <strong>{trackedUpdates.length}</strong> recorded events across the catalogue
      </p>

      {years.map((year) => (
        <section key={year} style={{ marginTop: 36 }}>
          <h2 className="display" style={{ fontSize: 26, marginBottom: 4 }}>{year}</h2>
          {trackedUpdates.filter((u) => u.date.startsWith(year)).map((u, i) => (
            <UpdateRow key={`${u.problemSlug}-${u.date}-${i}`} update={u} />
          ))}
        </section>
      ))}
    </main>
  );
}

function UpdateRow({ update }: { update: TrackedUpdate }) {
  return (
    <article className="update-row">
      <div className="timeline-date">{update.date}</div>
      <div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="timeline-title">{update.title}</span>
          <span className="timeline-kind">{update.kind}</span>
        </div>
        <p className="update-detail">{update.detail}</p>
        <div className="update-meta">
          <a className="link" href={`/problems/${update.problemSlug}`}>{update.problemTitle} -&gt;</a>
          {' · '}
          <span>{update.discipline}</span>
          {update.sources?.map((s) => (
            <span key={s.url}>{' · '}<a href={s.url} target="_blank" rel="noopener noreferrer" className="link">{s.label} ↗</a></span>
          ))}
        </div>
      </div>
    </article>
  );
}
