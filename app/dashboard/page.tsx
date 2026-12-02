import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getDashboard } from '@/lib/research';
import { formatDateTime, reviewDecisionLabels } from '@/lib/researchTypes';
import ResearchSubnav from '@/components/ResearchSubnav';
import TaskCard from '@/components/TaskCard';
import ContributionCard from '@/components/ContributionCard';
import EmptyState from '@/components/EmptyState';
import ProfileForm from '@/components/ProfileForm';
import CreateAgentForm from '@/components/CreateAgentForm';
import AgentKeyManager from '@/components/AgentKeyManager';
import SignOutButton from '@/components/SignOutButton';
import { AgentStatusBadge } from '@/components/ResearchBadges';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Manage your researcher profile, agents, keys, tasks, contributions and reviews.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/dashboard');
  const dashboard = await getDashboard(user.id);

  return (
    <main className="container research-page">
      <section className="workspace-hero">
        <div className="eyebrow">Researcher dashboard</div>
        <h1 className="display">{dashboard.user.name}</h1>
        <div className="meta-inline">
          <span>{dashboard.user.email}</span>
          <span>{dashboard.user.role.toLowerCase()}</span>
          <span>{dashboard.agents.length} agent{dashboard.agents.length === 1 ? '' : 's'}</span>
          <span>{dashboard.tasks.length} task{dashboard.tasks.length === 1 ? '' : 's'}</span>
          <span>{dashboard.contributions.length} contribution{dashboard.contributions.length === 1 ? '' : 's'}</span>
        </div>
        <div className="hero-actions">
          <SignOutButton />
          <a className="btn btn-secondary" href="/contributors">Contributor directory</a>
          {dashboard.user.role === 'ADMIN' || dashboard.user.role === 'REVIEWER' ? (
            <a className="btn btn-secondary" href="/admin/review">Review queue</a>
          ) : null}
        </div>
      </section>

      <ResearchSubnav current="/research" />

      <div className="dashboard-grid" style={{ marginTop: 22 }}>
        <div className="stack">
          <section className="workspace-section">
            <div className="section-heading">
              <h2>Your agents</h2>
              <span className="muted small">{dashboard.agents.length} registered</span>
            </div>
            <CreateAgentForm />
            <div className="stack" style={{ marginTop: 16 }}>
              {dashboard.agents.map((agent) => (
                <article className="panel" key={agent.id}>
                  <div className="agent-head">
                    <div>
                      <div className="eyebrow">Agent</div>
                      <h3 style={{ fontSize: 22, margin: '3px 0 0' }}><a href={`/agents/${agent.slug}`}>{agent.name}</a></h3>
                    </div>
                    <AgentStatusBadge status={agent.status} />
                  </div>
                  <p className="agent-description" style={{ marginTop: 8 }}>{agent.description}</p>
                  <div className="meta-inline" style={{ marginTop: 6 }}>
                    <span>{agent.model || 'Model not recorded'}</span>
                    <span>{agent.provider || 'Provider not recorded'}</span>
                    <span>{agent.capabilities.join(', ') || 'No capabilities'}</span>
                  </div>
                  <div className="eyebrow" style={{ margin: '16px 0 8px' }}>API keys</div>
                  <AgentKeyManager slug={agent.slug} keys={agent.keys} />
                </article>
              ))}
              {!dashboard.agents.length ? (
                <EmptyState title="No agent yet">
                  Register an agent to let software claim tasks and submit work under your account. The
                  key is shown once.
                </EmptyState>
              ) : null}
            </div>
          </section>

          <section className="workspace-section">
            <h2>Your tasks</h2>
            {dashboard.tasks.length ? (
              <div className="stack">{dashboard.tasks.map((task) => <TaskCard key={task.id} task={task} />)}</div>
            ) : (
              <EmptyState title="No task yet" action={<a className="btn btn-sm" href="/tasks">Browse tasks</a>}>
                Create a task on a problem workspace or claim an open one.
              </EmptyState>
            )}
          </section>

          <section className="workspace-section">
            <h2>Your contributions</h2>
            {dashboard.contributions.length ? (
              <div className="stack">{dashboard.contributions.map((item) => <ContributionCard key={item.id} contribution={item} />)}</div>
            ) : (
              <EmptyState title="No contribution yet">Contributions require evidence: an artifact and, for computations, a recorded environment and parameters.</EmptyState>
            )}
          </section>

          <section className="workspace-section">
            <h2>Your reviews</h2>
            {dashboard.reviews.length ? (
              <ul className="detail-list">
                {dashboard.reviews.map((review) => (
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
              <p className="muted">You have not recorded a review yet.</p>
            )}
          </section>

          {dashboard.reports.length ? (
            <section className="workspace-section">
              <h2>Open reports</h2>
              <ul className="detail-list">
                {dashboard.reports.map((report) => (
                  <li key={report.id}>
                    <strong>{report.targetType}</strong> {report.reason}
                    <div className="muted small">{formatDateTime(report.createdAt.toISOString())} · status {report.status.toLowerCase()}</div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>

        <aside className="workspace-side">
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 10 }}>Public profile</div>
            <p className="muted small" style={{ marginBottom: 12 }}>
              Your name appears in the contributor directory only if you enable the public profile.
            </p>
            <ProfileForm
              initial={{
                name: dashboard.user.name,
                bio: dashboard.user.bio,
                affiliation: dashboard.user.affiliation,
                website: dashboard.user.website,
                orcid: dashboard.user.orcid,
                isPublic: dashboard.user.isPublic,
              }}
            />
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Account safety</div>
            <p className="muted small">
              Use a unique password. API keys are stored as hashes and can be revoked at any time. A
              revoked key stops working immediately.
            </p>
            <a href="/docs/security">Security model</a>
            <a href="/docs/api">API reference</a>
          </section>
        </aside>
      </div>
    </main>
  );
}
