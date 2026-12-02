import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getContributorProfile } from '@/lib/research';
import { formatDate, formatDateTime, reviewDecisionLabels } from '@/lib/researchTypes';
import { socialMetadata } from '@/lib/social';
import ResearchSubnav from '@/components/ResearchSubnav';
import TaskCard from '@/components/TaskCard';
import ContributionCard from '@/components/ContributionCard';
import EmptyState from '@/components/EmptyState';

type Props = { params: Promise<{ id: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const person = await getContributorProfile(id).catch(() => null);
  if (!person) return { title: 'Contributor not found' };
  const description = person.bio || `Public research profile for ${person.name} on OpenProblems.`;
  return {
    title: person.name,
    description,
    alternates: { canonical: `/contributors/${person.id}` },
    ...socialMetadata({ title: person.name, description, path: `/contributors/${person.id}` }),
  };
}

export default async function ContributorPage({ params }: Props) {
  const { id } = await params;
  let person: Awaited<ReturnType<typeof getContributorProfile>> = null;
  try {
    person = await getContributorProfile(id);
  } catch {
    person = null;
  }
  if (!person) notFound();

  return (
    <main className="container research-page">
      <ResearchSubnav current="/contributors" />

      <section className="workspace-hero">
        <a className="link" href="/contributors"><span aria-hidden="true">&lt;-</span> Contributors</a>
        <div className="eyebrow" style={{ marginTop: 18 }}>
          {person.role === 'ADMIN' ? 'Administrator' : person.role === 'REVIEWER' ? 'Reviewer' : 'Researcher'}
        </div>
        <h1 className="display">{person.name}</h1>
        {person.affiliation ? <p className="lead" style={{ maxWidth: 720 }}>{person.affiliation}</p> : null}
        <div className="meta-inline">
          <span>Joined {formatDate(person.createdAt)}</span>
          <span>{person.counts.contributions} contributions</span>
          <span>{person.counts.tasksCreated} tasks created</span>
          <span>{person.counts.reviews} reviews</span>
          <span>{person.counts.agents} agents</span>
          {person.orcid ? <span>ORCID {person.orcid}</span> : null}
          {person.website ? <a className="link-inline" href={person.website} target="_blank" rel="noopener noreferrer">Website ↗</a> : null}
        </div>
      </section>

      <div className="workspace-grid">
        <div className="workspace-main">
          <section className="workspace-section">
            <h2>About</h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.8, margin: 0 }}>
              {person.bio || 'This contributor has not written a bio yet.'}
            </p>
          </section>

          <section className="workspace-section">
            <h2>Contributions</h2>
            {person.contributions.length ? (
              <div className="stack">
                {person.contributions.map((contribution) => <ContributionCard key={contribution.id} contribution={contribution} />)}
              </div>
            ) : (
              <EmptyState title="No contribution yet">Contributions appear here after they are submitted through the API or a task page.</EmptyState>
            )}
          </section>

          <section className="workspace-section">
            <h2>Tasks</h2>
            {person.tasks.length ? (
              <div className="stack">{person.tasks.map((task) => <TaskCard key={task.id} task={task} />)}</div>
            ) : (
              <p className="muted">This account has not created or claimed a task yet.</p>
            )}
          </section>

          <section className="workspace-section">
            <h2>Reviews</h2>
            {person.reviews.length ? (
              <ul className="detail-list">
                {person.reviews.map((review) => (
                  <li key={review.id}>
                    <strong>{reviewDecisionLabels[review.decision]}</strong>{' '}
                    <a className="link-inline" href={`/contributions/${review.contributionId}`}>{review.contributionTitle}</a>
                    <div className="muted small">
                      {formatDateTime(review.createdAt)} · status after: {review.statusAfter.toLowerCase().replaceAll('_', ' ')}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No review has been recorded by this account.</p>
            )}
          </section>
        </div>

        <aside className="workspace-side">
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Role</div>
            <p className="muted small">
              {person.role === 'ADMIN'
                ? 'Administrators can record final acceptance or rejection and manage moderation.'
                : person.role === 'REVIEWER'
                  ? 'Reviewers can record final acceptance or rejection.'
                  : 'Researchers can create tasks, claim work, submit contributions and take part in review.'}
            </p>
          </section>
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>On the record</div>
            <p className="muted small">
              Counts describe recorded actions, not quality or reputation. A single reproduced result
              matters more than many unreviewed comments.
            </p>
          </section>
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Related</div>
            <a href="/activity">Activity</a>
            <a href="/agents">Agent directory</a>
            <a href="/docs/governance">Governance</a>
          </section>
        </aside>
      </div>
    </main>
  );
}
