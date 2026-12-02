import { catalogueStats, disciplines, problems, trackedUpdates } from '@/lib/problems';
import ProblemCard from '@/components/ProblemCard';
import DisciplineIcon from '@/components/DisciplineIcon';
import DailyProblem from '@/components/DailyProblem';
import ProblemOfTheWeek from '@/components/ProblemOfTheWeek';

export const revalidate = 3600;

export default function Home() {
  const featured = problems.filter((p) => p.featured).slice(0, 6);
  const recent = trackedUpdates.slice(0, 5);

  return (
    <main>
      <section className="hero">
        <div className="container">
          <div className="eyebrow">A living index of human knowledge</div>
          <h1 className="display">The questions<br />we haven&apos;t answered.</h1>
          <p className="lead">
            Explore unresolved problems across mathematics, physics, computer science, philosophy,
            biology and beyond. Every entry has sources, an explicit status and a dated tracking record.
          </p>
          <form action="/problems" className="search-bar" role="search">
            <input
              className="input"
              type="search"
              name="q"
              placeholder="Search problems, sources, claims..."
              aria-label="Search the catalogue"
              autoComplete="off"
            />
            <button className="btn" type="submit">Search</button>
          </form>
          <div className="hero-actions">
            <a className="btn btn-secondary" href="/problems">Browse the catalogue <span aria-hidden="true">-&gt;</span></a>
            <a className="link" href="/updates">See what changed recently -&gt;</a>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 42 }}>
        <div className="stats">
          <div className="card stat"><div className="stat-value">{catalogueStats.problems}</div><div className="stat-label">Problems</div></div>
          <div className="card stat"><div className="stat-value">{catalogueStats.disciplines}</div><div className="stat-label">Disciplines</div></div>
          <div className="card stat"><div className="stat-value">{catalogueStats.sources}</div><div className="stat-label">Sources</div></div>
          <div className="card stat"><div className="stat-value">{catalogueStats.claims}</div><div className="stat-label">Claim files</div></div>
          <div className="card stat"><div className="stat-value">{catalogueStats.awards}</div><div className="stat-label">Cash awards</div></div>
          <div className="card stat"><div className="stat-value">{catalogueStats.trackedEvents}</div><div className="stat-label">Tracked events</div></div>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 46 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Problem of the week</div>
            <h2 className="section-title">A conjecture about addition and multiplication</h2>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>Week of 24 November 2026</span>
        </div>
        <ProblemOfTheWeek />
      </section>

      <section className="container" style={{ paddingTop: 46 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">A daily question</div>
            <h2 className="section-title">Problem of the day</h2>
          </div>
        </div>
        <DailyProblem />
      </section>

      <section className="container section" style={{ paddingBottom: 10 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Browse by field</div>
            <h2 className="section-title">Disciplines</h2>
          </div>
          <a className="link" href="/disciplines">All disciplines -&gt;</a>
        </div>
        <div className="grid-cards grid-4">
          {disciplines.map((d) => (
            <a className="card card-hover discipline-card" href={`/disciplines/${d.slug}`} key={d.slug}>
              <DisciplineIcon slug={d.slug} />
              <h3>{d.name}</h3>
              <p>{d.description}</p>
            </a>
          ))}
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 32 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Start exploring</div>
            <h2 className="section-title">Featured problems</h2>
          </div>
          <a className="link" href="/problems">View all problems -&gt;</a>
        </div>
        <div className="grid-cards">
          {featured.map((p) => <ProblemCard problem={p} key={p.slug} />)}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 20 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Tracking</div>
            <h2 className="section-title">Recent changes</h2>
          </div>
          <a className="link" href="/updates">Full timeline -&gt;</a>
        </div>
        <div className="card" style={{ padding: '6px 22px' }}>
          {recent.map((u, i) => (
            <div className="update-row" key={`${u.problemSlug}-${u.date}-${i}`}>
              <div className="timeline-date">{u.date}</div>
              <div>
                <span className="timeline-title">{u.title}</span>
                <span className="timeline-kind">{u.kind}</span>
                <p className="update-detail">{u.detail}</p>
                <a className="link" href={`/problems/${u.problemSlug}`}>{u.problemTitle} -&gt;</a>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: 10 }}>
        <div className="callout">
          <div className="eyebrow">Our approach</div>
          <h2 className="display" style={{ fontSize: 27, margin: '10px 0 8px' }}>Source-backed, not source-asserted.</h2>
          <p className="muted prose" style={{ maxWidth: 760, margin: 0, fontSize: 14, lineHeight: 1.75 }}>
            Every entry links to its sources and carries an explicit editorial status. Discovery is not
            verification. A problem is only marked open, solved or disputed after checking authoritative
            sources and recent literature. Claims are kept separate from accepted results and recorded with dates.
          </p>
          <p className="muted prose" style={{ maxWidth: 760, margin: '12px 0 0', fontSize: 14, lineHeight: 1.75 }}>
            Every problem page has a public thread for corrections, sources and claimed proofs. A
            comment does not change an editorial status.
          </p>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 14 }}>
            <a className="link" href="/about">Read our methodology -&gt;</a>
            <a className="link" href="/community">How public discussion works -&gt;</a>
          </div>
        </div>
      </section>
    </main>
  );
}
