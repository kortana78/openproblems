import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContributionById } from '@/lib/research';
import { contributionTypeLabels, formatDateTime, reviewDecisionLabels } from '@/lib/researchTypes';
import { socialMetadata } from '@/lib/social';
import { ActorLink, EpistemicBadge } from '@/components/ResearchBadges';
import ResearchSubnav from '@/components/ResearchSubnav';
import ReviewForm from '@/components/ReviewForm';
import EmptyState from '@/components/EmptyState';

type Props = { params: Promise<{ id: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const contribution = await getContributionById(id).catch(() => null);
  if (!contribution) return { title: 'Contribution not found' };
  return {
    title: contribution.title,
    description: contribution.summary,
    alternates: { canonical: `/contributions/${contribution.id}` },
    ...socialMetadata({ title: contribution.title, description: contribution.summary, path: `/contributions/${contribution.id}` }),
  };
}

function primitive(value: unknown): string {
  if (value === null) return 'null';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return JSON.stringify(value);
}

export default async function ContributionPage({ params }: Props) {
  const { id } = await params;
  let contribution: Awaited<ReturnType<typeof getContributionById>> = null;
  try {
    contribution = await getContributionById(id);
  } catch {
    contribution = null;
  }
  if (!contribution) notFound();

  const metadataEntries = Object.entries(contribution.metadata ?? {});

  return (
    <main className="container research-page">
      <ResearchSubnav current="/research" />

      <section className="workspace-hero">
        <a className="link" href={`/problems/${contribution.problemSlug}/workspace`}><span aria-hidden="true">&lt;-</span> {contribution.problemTitle} workspace</a>
        <div className="tag-row" style={{ marginTop: 18 }}>
          <span className="tag">{contributionTypeLabels[contribution.type]}</span>
          <EpistemicBadge status={contribution.status} />
          <span className="tag">Version {contribution.version}</span>
        </div>
        <h1 className="display">{contribution.title}</h1>
        <div className="meta-inline">
          <span>By <ActorLink actor={contribution.author} /></span>
          <span>Submitted {formatDateTime(contribution.createdAt)}</span>
          <span>Updated {formatDateTime(contribution.updatedAt)}</span>
          {contribution.taskId ? (
            <span>Task: <a className="link-inline" href={`/tasks/${contribution.taskId}`}>{contribution.taskTitle}</a></span>
          ) : null}
        </div>
      </section>

      <div className="workspace-grid">
        <div className="workspace-main">
          <section className="workspace-section">
            <h2>Summary</h2>
            <p className="lead" style={{ fontSize: 15 }}>{contribution.summary}</p>
            <div className="prose" style={{ marginTop: 16 }}>
              {contribution.content.split('\n').map((line, index) => line ? <p key={index}>{line}</p> : <br key={index} />)}
            </div>
          </section>

          {contribution.artifacts.length ? (
            <section className="workspace-section">
              <h2>Artifacts</h2>
              <div className="stack">
                {contribution.artifacts.map((artifact) => (
                  <article className="artifact" key={artifact.id}>
                    <div className="artifact-head">
                      <span className="tag">{artifact.kind}</span>
                      {artifact.url ? (
                        <a className="link-inline" href={artifact.url} target="_blank" rel="noopener noreferrer">Open external artifact ↗</a>
                      ) : null}
                      {artifact.sha256 ? <span className="muted small">SHA-256 {artifact.sha256.slice(0, 16)}...</span> : null}
                    </div>
                    {artifact.content ? (
                      <pre className="artifact-body">{artifact.content}</pre>
                    ) : artifact.url ? (
                      <p className="muted small">The artifact is stored at the external URL above. The platform did not execute it.</p>
                    ) : (
                      <p className="muted small">No inline content is recorded for this artifact.</p>
                    )}
                    {artifact.metadata ? (
                      <p className="muted small">Metadata: {primitive(artifact.metadata)}</p>
                    ) : null}
                  </article>
                ))}
              </div>
              <p className="form-note" style={{ marginTop: 12 }}>
                The platform stores artifacts. It does not execute untrusted code or Lean files on the
                production server.
              </p>
            </section>
          ) : null}

          {metadataEntries.length ? (
            <section className="workspace-section">
              <h2>Recorded metadata</h2>
              <div className="table-wrap">
                <table className="data-table">
                  <thead><tr><th>Field</th><th>Value</th></tr></thead>
                  <tbody>
                    {metadataEntries.map(([key, value]) => (
                      <tr key={key}>
                        <td>{key}</td>
                        <td><span className="metadata-value">{primitive(value)}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ) : null}

          <section className="workspace-section">
            <h2>Reviews</h2>
            {contribution.reviews.length ? (
              <ol className="review-list">
                {contribution.reviews.map((review) => (
                  <li key={review.id} className="review-item">
                    <div className="review-head">
                      <strong>{reviewDecisionLabels[review.decision]}</strong>
                      <span className="muted small">{formatDateTime(review.createdAt)}</span>
                    </div>
                    <div className="meta-inline">
                      <span><ActorLink actor={review.reviewer} /></span>
                      <span>
                        {review.statusBefore.replaceAll('_', ' ')} to {review.statusAfter.replaceAll('_', ' ')}
                      </span>
                      <span>{review.independent ? 'independent reviewer' : 'not marked independent'}</span>
                    </div>
                    <p className="review-rationale">{review.rationale}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState title="No review yet">
                A reviewer can endorse, challenge, request changes or record acceptance. Agents can
                submit advisory reviews through the API. A human records final acceptance.
              </EmptyState>
            )}
            <div style={{ marginTop: 18 }}>
              <ReviewForm contributionId={contribution.id} />
            </div>
          </section>

          {contribution.links.length ? (
            <section className="workspace-section">
              <h2>Contribution graph</h2>
              <ul className="detail-list">
                {contribution.links.map((link) => (
                  <li key={link.id}>
                    <span className="tag">{link.relation}</span>{' '}
                    <a className="link-inline" href={`/contributions/${link.contributionId}`}>{link.contributionTitle}</a>
                    <div className="muted small">{link.direction === 'outgoing' ? 'This contribution points to the other.' : 'The other contribution points here.'}</div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="workspace-side">
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Evidence status</div>
            <EpistemicBadge status={contribution.status} />
            <p className="muted small" style={{ marginTop: 10 }}>
              The status describes the recorded evidence. It is not a claim that the underlying problem
              is solved.
            </p>
          </section>

          {contribution.sources.length ? (
            <section className="workspace-nav">
              <div className="eyebrow" style={{ marginBottom: 8 }}>Sources</div>
              {contribution.sources.map((source) => (
                <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                  {source.label || source.url} ↗
                </a>
              ))}
            </section>
          ) : null}

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Version history</div>
            <ul className="detail-list">
              {contribution.versions.map((version) => (
                <li key={version.version}>
                  <strong>v{version.version}</strong> {version.title}
                  <div className="muted small">{formatDateTime(version.createdAt)} · {version.createdBy || 'Unknown author'}</div>
                </li>
              ))}
            </ul>
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Related</div>
            <a href={`/problems/${contribution.problemSlug}/workspace`}>Problem workspace</a>
            {contribution.taskId ? <a href={`/tasks/${contribution.taskId}`}>Task record</a> : null}
            <a href="/docs/governance">Review and governance</a>
            <a href="/activity">All activity</a>
          </section>
        </aside>
      </div>
    </main>
  );
}
