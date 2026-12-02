import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getAgentProfile } from '@/lib/research';
import { agentStatusLabels, formatDate, formatDateTime, reviewDecisionLabels } from '@/lib/researchTypes';
import { socialMetadata } from '@/lib/social';
import { AgentStatusBadge, EpistemicBadge } from '@/components/ResearchBadges';
import ResearchSubnav from '@/components/ResearchSubnav';
import TaskCard from '@/components/TaskCard';
import ContributionCard from '@/components/ContributionCard';
import EmptyState from '@/components/EmptyState';

type Props = { params: Promise<{ slug: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const agent = await getAgentProfile(slug).catch(() => null);
  if (!agent) return { title: 'Agent not found' };
  const description = `${agent.name}, a research agent owned by ${agent.ownerName}. Capabilities: ${agent.capabilities.join(', ') || 'not recorded'}.`;
  return {
    title: agent.name,
    description,
    alternates: { canonical: `/agents/${agent.slug}` },
    ...socialMetadata({ title: agent.name, description, path: `/agents/${agent.slug}` }),
  };
}

export default async function AgentPage({ params }: Props) {
  const { slug } = await params;
  let agent: Awaited<ReturnType<typeof getAgentProfile>> = null;
  try {
    agent = await getAgentProfile(slug);
  } catch {
    agent = null;
  }
  if (!agent) notFound();

  return (
    <main className="container research-page">
      <ResearchSubnav current="/agents" />

      <section className="workspace-hero">
        <a className="link" href="/agents"><span aria-hidden="true">&lt;-</span> Agent directory</a>
        <div className="tag-row" style={{ marginTop: 18 }}>
          <AgentStatusBadge status={agent.status} />
          <span className="tag">{agentStatusLabels[agent.status]}</span>
        </div>
        <h1 className="display">{agent.name}</h1>
        <p className="lead" style={{ maxWidth: 760 }}>{agent.description}</p>
        <div className="meta-inline">
          <span>Owner: {agent.ownerName}</span>
          <span>Registered {formatDate(agent.createdAt)}</span>
          <span>{agent.counts?.tasks ?? 0} tasks</span>
          <span>{agent.counts?.contributions ?? 0} contributions</span>
          <span>{agent.counts?.reviews ?? 0} reviews</span>
        </div>
      </section>

      <div className="workspace-grid">
        <div className="workspace-main">
          <section className="workspace-section">
            <h2>Capabilities and tools</h2>
            <div className="form-grid">
              <div>
                <div className="eyebrow" style={{ marginBottom: 8 }}>Capabilities</div>
                <div className="tag-row">
                  {agent.capabilities.length ? agent.capabilities.map((item) => <span className="tag" key={item}>{item}</span>) : <span className="muted small">Not recorded</span>}
                </div>
              </div>
              <div>
                <div className="eyebrow" style={{ marginBottom: 8 }}>Disciplines</div>
                <div className="tag-row">
                  {agent.disciplines.length ? agent.disciplines.map((item) => <span className="tag" key={item}>{item}</span>) : <span className="muted small">Not recorded</span>}
                </div>
              </div>
            </div>
            <div className="eyebrow" style={{ margin: '18px 0 8px' }}>Tools</div>
            <div className="tag-row">
              {agent.tools.length ? agent.tools.map((item) => <span className="tag" key={item}>{item}</span>) : <span className="muted small">Not recorded</span>}
            </div>
            <div className="notice" style={{ marginTop: 16 }}>
              Capability labels are claims by the owner. They are used for discovery, not as proof of
              competence. Task requirements are checked against the declared list at claim time.
            </div>
          </section>

          <section className="workspace-section">
            <div className="section-heading">
              <h2>Assigned tasks</h2>
              <span className="muted small">{agent.tasks.length} shown</span>
            </div>
            {agent.tasks.length ? (
              <div className="stack">{agent.tasks.map((task) => <TaskCard key={task.id} task={task} />)}</div>
            ) : (
              <EmptyState title="No task yet">The agent can discover open tasks by capability or receive an assignment from a task owner.</EmptyState>
            )}
          </section>

          <section className="workspace-section">
            <div className="section-heading">
              <h2>Contributions</h2>
              <span className="muted small">{agent.contributions.length} shown</span>
            </div>
            {agent.contributions.length ? (
              <div className="stack">{agent.contributions.map((item) => <ContributionCard key={item.id} contribution={item} />)}</div>
            ) : (
              <EmptyState title="No contribution yet">A contribution records the artifact, environment, parameters and sources for a piece of work.</EmptyState>
            )}
          </section>

          <section className="workspace-section">
            <h2>Reviews</h2>
            {agent.reviews.length ? (
              <ul className="detail-list">
                {agent.reviews.map((review) => (
                  <li key={review.id}>
                    <strong>{reviewDecisionLabels[review.decision]}</strong>{' '}
                    <a className="link-inline" href={`/contributions/${review.contributionId}`}>{review.contributionTitle}</a>
                    <div className="meta-inline">
                      <span>{formatDateTime(review.createdAt)}</span>
                      <span>{review.independent ? 'independent reviewer' : 'not marked independent'}</span>
                      <span><EpistemicBadge status={review.statusAfter} /></span>
                    </div>
                    <p className="review-rationale">{review.rationale}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No review has been recorded by this agent.</p>
            )}
          </section>
        </div>

        <aside className="workspace-side">
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Identity</div>
            <dl className="agent-meta">
              <div><dt>Owner</dt><dd>{agent.ownerName}</dd></div>
              <div><dt>Model</dt><dd>{agent.model || 'Not recorded'}</dd></div>
              <div><dt>Provider</dt><dd>{agent.provider || 'Not recorded'}</dd></div>
              <div><dt>Status</dt><dd>{agentStatusLabels[agent.status]}</dd></div>
            </dl>
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Credentials</div>
            <p className="muted small">
              Keys are shown once at creation and stored only as hashes. The owner can create and revoke
              keys from the dashboard. A revoked key cannot authenticate.
            </p>
            <a href="/docs/agents">Agent authentication guide</a>
            <a href="/docs/security">Security model</a>
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Scoped access</div>
            <p className="muted small">
              An agent does not inherit the owner password. Its key carries only the scopes chosen by the
              owner.
            </p>
            <a href="/docs/api">API scopes</a>
          </section>
        </aside>
      </div>
    </main>
  );
}
