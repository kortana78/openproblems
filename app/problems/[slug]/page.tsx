import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProblem, problems, statusMeta } from '@/lib/problems';
import StatusBadge from '@/components/StatusBadge';
import ProblemCard from '@/components/ProblemCard';
import FollowButton from '@/components/FollowButton';
import CopyLinkButton from '@/components/CopyLinkButton';
import CommunityNotes from '@/components/CommunityNotes';
import PublicDiscussion from '@/components/PublicDiscussion';
import { newDiscussionUrl } from '@/lib/community';
import { describeTag } from '@/lib/tagDescriptions';
import { analogies } from '@/lib/analogies';
import { getHistory } from '@/lib/histories';
import { abcSocialImage, socialMetadata } from '@/lib/social';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return problems.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = getProblem(slug);
  if (!p) return { title: 'Problem not found' };
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/problems/${p.slug}` },
    ...socialMetadata({
      title: p.title,
      description: p.summary,
      path: `/problems/${p.slug}`,
      type: 'article',
      image: p.slug === 'abc-conjecture' ? abcSocialImage : undefined,
    }),
  };
}

export default async function ProblemPage({ params }: Props) {
  const { slug } = await params;
  const p = getProblem(slug);
  if (!p) notFound();

  const related = problems.filter((x) => x.discipline === p.discipline && x.slug !== p.slug).slice(0, 3);
  const meta = statusMeta[p.status];
  const disciplineSlug = p.discipline.toLowerCase().replaceAll(' ', '-');
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: p.title,
    description: p.summary,
    about: p.tags,
    url: `https://openproblems.vercel.app/problems/${p.slug}`,
    isPartOf: { '@type': 'WebSite', name: 'OpenProblems', url: 'https://openproblems.vercel.app' },
  };

  return (
    <main className="container" style={{ paddingTop: 44, maxWidth: 1000 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <a className="link" href="/problems"><span aria-hidden="true">&lt;-</span> Back to catalogue</a>

      <div style={{ marginTop: 28, display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <a className="tag" href={`/disciplines/${disciplineSlug}`}>{p.discipline}</a>
        <span className="tag">{p.subfield}</span>
        <StatusBadge status={p.status} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <h1 className="display" style={{ fontSize: 'clamp(38px, 6vw, 62px)', margin: '18px 0 14px', maxWidth: 820 }}>{p.title}</h1>
        <div style={{ paddingBottom: 18, display: 'flex', gap: 8 }}>
          <FollowButton slug={p.slug} />
          <CopyLinkButton />
        </div>
      </div>
      <p className="lead" style={{ maxWidth: 780 }}>{p.summary}</p>

      <section className="card detail-section" style={{ marginTop: 30 }}>
        <div className="eyebrow" style={{ marginBottom: 16 }}>Problem statement</div>
        <p className="statement">{p.statement}</p>
      </section>

      <section className="proof-box" style={{ marginTop: 16 }}>
        <div className="eyebrow">Research workspace</div>
        <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.8, margin: '10px 0 0' }}>
          Tasks, contributions and the evidence trail for this problem are tracked in a separate
          workspace. The catalogue entry records the problem. The workspace records work in progress.
        </p>
        <p style={{ margin: '10px 0 0' }}>
          <a className="link" href={`/problems/${p.slug}/workspace`}>
            Open the research workspace -&gt;
          </a>
        </p>
      </section>

      {p.technical && (
        <section className="card detail-section" style={{ marginTop: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 12 }}>Technical overview</div>
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.85, margin: 0 }}>{p.technical}</p>
        </section>
      )}

      {p.researchNote && (
        <section className="proof-box" style={{ marginTop: 16 }}>
          <div className="eyebrow">Research note</div>
          <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.8, margin: '10px 0 0' }}>
            {p.researchNote.description}
          </p>
          <p style={{ margin: '10px 0 0' }}>
            <a className="link" href={p.researchNote.href}>
              {p.researchNote.label} -&gt;
            </a>
          </p>
        </section>
      )}

      {analogies[p.slug] && (
        <section className="proof-box" style={{ marginTop: 16 }}>
          <div className="eyebrow">In plain language</div>
          <p style={{ fontSize: 15 }}>{analogies[p.slug]}</p>
        </section>
      )}

      <section className="card detail-section" style={{ marginTop: 16 }}>
        <div className="eyebrow" style={{ marginBottom: 12 }}>How it came about</div>
        <p className="muted" style={{ fontSize: 14, lineHeight: 1.85, margin: 0 }}>{getHistory(p)}</p>
      </section>

      <div className="detail-grid" style={{ marginTop: 16 }}>
        <section className="card detail-section">
          <div className="eyebrow" style={{ marginBottom: 18 }}>Details</div>
          <dl className="meta-list">
            <div><dt>Originator</dt><dd>{p.originator || 'Not established'}</dd></div>
            <div><dt>Proposed</dt><dd>{p.proposed || 'Not established'}</dd></div>
            <div><dt>Prize</dt><dd>{p.prize || 'None recorded'}</dd></div>
            <div><dt>Editorial status</dt><dd>{meta.label}</dd></div>
            <div><dt>Monetary award</dt><dd>{p.monetaryAward || 'None recorded'}</dd></div>
          </dl>
          <div className="eyebrow" style={{ marginTop: 26, marginBottom: 8 }}>What this status means</div>
          <p className="muted" style={{ fontSize: 13, margin: 0 }}>{meta.description}</p>
        </section>

        <section className="card detail-section">
          <div className="eyebrow" style={{ marginBottom: 12 }}>Keywords and what they mean</div>
          <div className="keyword-list">
            {p.tags.map((t) => (
              <div className="keyword-row" key={t}>
                <span className="tag">{t}</span>
                <span className="muted">{describeTag(t)}</span>
              </div>
            ))}
          </div>
          <div className="eyebrow" style={{ marginTop: 26, marginBottom: 4 }}>Sources ({p.sources.length})</div>
          {p.sources.map((s, i) => (
            <div className="source-item" key={`${s.url}-${i}`}>
              <div style={{ minWidth: 0 }}>
                <div className="source-kind">{s.kind}</div>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          ))}
        </section>
      </div>

      {p.claims.length > 0 && (
        <section className="card detail-section" style={{ marginTop: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 6 }}>Claimed results and disputes</div>
          <p className="muted" style={{ fontSize: 13, margin: '0 0 14px' }}>
            These are claims or contested sources, not accepted solutions. They are tracked for context.
          </p>
          {p.claims.map((c, i) => (
            <div className="source-item" key={`${c.url}-${i}`}>
              <div style={{ minWidth: 0 }}>
                <div className="source-kind">{c.kind}</div>
                <a href={c.url} target="_blank" rel="noopener noreferrer">{c.label} <span aria-hidden="true">↗</span></a>
              </div>
            </div>
          ))}
          <p className="muted" style={{ fontSize: 12, margin: '14px 0 0', lineHeight: 1.7 }}>
            Have new evidence or a claimed proof?{' '}
            <a className="link" href={newDiscussionUrl} target="_blank" rel="noopener noreferrer">
              Open a public thread ↗
            </a>
          </p>
        </section>
      )}

      {p.aiNote && (
        <section className="card detail-section" style={{ marginTop: 16 }}>
          <div className="eyebrow">AI and computational approaches</div>
          <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.8, margin: '10px 0 0' }}>{p.aiNote}</p>
        </section>
      )}

      {p.proof && (
        <section className="proof-box" style={{ marginTop: 16 }}>
          <div className="eyebrow">Proof sketch</div>
          <p>{p.proof.sketch}</p>
          {p.proof.formal && (
            <p style={{ fontSize: 13 }}>
              <strong>Mechanised proof:</strong>{' '}
              <a className="link" href={p.proof.formal.url} target="_blank" rel="noopener noreferrer">
                {p.proof.formal.label} ({p.proof.formal.system}) ↗
              </a>
            </p>
          )}
          <p style={{ fontSize: 13 }}>
            <a className="link" href="/formal">What a machine check proves -&gt;</a>
          </p>
        </section>
      )}

      {p.timeline.length > 0 && (
        <section className="card detail-section" style={{ marginTop: 16 }}>
          <div className="eyebrow" style={{ marginBottom: 16 }}>Tracking history</div>
          <ul className="timeline">
            {p.timeline.map((t, i) => (
              <li className="timeline-item" key={`${t.date}-${i}`}>
                <span className="timeline-date">{t.date}</span>
                <div>
                  <span className="timeline-title">{t.title}</span>
                  <span className="timeline-kind">{t.kind}</span>
                  <div className="timeline-detail">{t.detail}</div>
                  {t.sources?.map((s) => (
                    <div key={s.url} style={{ marginTop: 6 }}>
                      <a className="link" href={s.url} target="_blank" rel="noopener noreferrer">{s.label} ↗</a>
                    </div>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <a className="link" href="/updates" style={{ marginTop: 16 }}>See all tracking updates -&gt;</a>
        </section>
      )}

      <div className="callout" style={{ marginTop: 16 }}>
        <div className="eyebrow">Editorial note</div>
        <p className="muted prose" style={{ marginTop: 10, fontSize: 13.5, marginBottom: 0 }}>{p.sourceNote}</p>
        <p style={{ margin: '12px 0 0', fontSize: 12 }}>
          <a className="link" href={newDiscussionUrl} target="_blank" rel="noopener noreferrer">
            Found an error or a missing source? Open a public correction thread ↗
          </a>
        </p>
      </div>

      <PublicDiscussion term={`Problem: ${p.title}`} />

      <CommunityNotes slug={p.slug} />

      {related.length > 0 && (
        <section style={{ paddingTop: 50 }}>
          <div className="section-head">
            <div>
              <div className="eyebrow">Keep exploring</div>
              <h2 className="section-title">More in {p.discipline}</h2>
            </div>
            <a className="link" href={`/disciplines/${disciplineSlug}`}>View discipline -&gt;</a>
          </div>
          <div className="grid-cards">
            {related.map((r) => <ProblemCard problem={r} key={r.slug} />)}
          </div>
        </section>
      )}
    </main>
  );
}
