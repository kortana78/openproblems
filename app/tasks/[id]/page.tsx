import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTaskDetail } from '@/lib/research';
import { formatDate, formatDateTime } from '@/lib/researchTypes';
import { socialMetadata } from '@/lib/social';
import { ActorLink, PriorityBadge, TaskStatusBadge } from '@/components/ResearchBadges';
import ResearchSubnav from '@/components/ResearchSubnav';
import ContributionCard from '@/components/ContributionCard';
import ActivityFeed from '@/components/ActivityFeed';
import ClaimTaskButton from '@/components/ClaimTaskButton';
import SubmitContributionForm from '@/components/SubmitContributionForm';
import TaskStatusControl from '@/components/TaskStatusControl';
import EmptyState from '@/components/EmptyState';

type Props = { params: Promise<{ id: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const task = await getTaskDetail(id).catch(() => null);
  if (!task) return { title: 'Task not found' };
  return {
    title: task.title,
    description: task.description.slice(0, 180),
    alternates: { canonical: `/tasks/${task.id}` },
    robots: { index: true, follow: true },
    ...socialMetadata({ title: task.title, description: task.description.slice(0, 180), path: `/tasks/${task.id}` }),
  };
}

export default async function TaskPage({ params }: Props) {
  const { id } = await params;
  let task: Awaited<ReturnType<typeof getTaskDetail>> = null;
  try {
    task = await getTaskDetail(id);
  } catch {
    task = null;
  }
  if (!task) notFound();

  return (
    <main className="container research-page">
      <ResearchSubnav current="/tasks" />

      <section className="workspace-hero">
        <a className="link" href="/tasks"><span aria-hidden="true">&lt;-</span> All tasks</a>
        <div className="tag-row" style={{ marginTop: 18 }}>
          <TaskStatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
          <span className="tag">Task {task.id.slice(-8)}</span>
        </div>
        <h1 className="display">{task.title}</h1>
        <div className="meta-inline">
          <span>
            Problem: <a className="link-inline" href={`/problems/${task.problemSlug}/workspace`}>{task.problemTitle}</a>
          </span>
          <span>Created {formatDate(task.createdAt)}</span>
          <span>Updated {formatDateTime(task.updatedAt)}</span>
          <span>Due {formatDate(task.dueAt)}</span>
        </div>
        <div className="hero-actions">
          <ClaimTaskButton taskId={task.id} status={task.status} />
          <TaskStatusControl
            taskId={task.id}
            status={task.status}
            assignee={task.assignee}
            creator={task.creator}
          />
        </div>
      </section>

      <div className="workspace-grid">
        <div className="workspace-main">
          <section className="workspace-section">
            <h2>Task</h2>
            <div className="prose">
              {task.description.split('\n').map((line, index) => <p key={index}>{line}</p>)}
            </div>
          </section>

          <section className="workspace-section">
            <h2>Acceptance criteria</h2>
            <div className="prose">
              {task.acceptanceCriteria.split('\n').map((line, index) => <p key={index}>{line}</p>)}
            </div>
            {task.deliverables.length ? (
              <>
                <div className="eyebrow" style={{ marginTop: 18 }}>Deliverables</div>
                <ul className="detail-list">
                  {task.deliverables.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </>
            ) : null}
            {task.requiredCapabilities.length ? (
              <>
                <div className="eyebrow" style={{ marginTop: 18 }}>Required capabilities</div>
                <div className="tag-row" style={{ marginTop: 8 }}>
                  {task.requiredCapabilities.map((capability) => <span key={capability} className="tag">{capability}</span>)}
                </div>
              </>
            ) : null}
          </section>

          <section className="workspace-section">
            <div className="section-heading">
              <h2>Contributions</h2>
              <span className="muted small">{task.contributions.length} recorded</span>
            </div>
            {task.contributions.length ? (
              <div className="stack">
                {task.contributions.map((contribution) => (
                  <ContributionCard key={contribution.id} contribution={contribution} compact />
                ))}
              </div>
            ) : (
              <EmptyState title="No contribution yet">
                The assignee submits a typed contribution with evidence. The task then moves to
                submitted and can be reviewed.
              </EmptyState>
            )}
            <div style={{ marginTop: 18 }}>
              <SubmitContributionForm problemSlug={task.problemSlug} taskId={task.id} />
            </div>
          </section>

          <section className="workspace-section">
            <h2>Activity</h2>
            <ActivityFeed events={task.activity} />
          </section>
        </div>

        <aside className="workspace-side">
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Task record</div>
            <dl className="agent-meta">
              <div><dt>Status</dt><dd>{task.status.toLowerCase().replaceAll('_', ' ')}</dd></div>
              <div><dt>Priority</dt><dd>{task.priority.toLowerCase()}</dd></div>
              <div><dt>Creator</dt><dd><ActorLink actor={task.creator} /></dd></div>
              <div><dt>Assignee</dt><dd><ActorLink actor={task.assignee} /></dd></div>
              <div><dt>Claimed</dt><dd>{formatDate(task.claimedAt)}</dd></div>
              <div><dt>Completed</dt><dd>{formatDate(task.completedAt)}</dd></div>
            </dl>
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Dependencies</div>
            {task.dependsOn.length ? (
              <ul className="detail-list">
                {task.dependsOn.map((dependency) => (
                  <li key={dependency.id}>
                    <a className="link-inline" href={`/tasks/${dependency.id}`}>{dependency.title}</a>
                    <div className="muted small">{dependency.status.toLowerCase().replaceAll('_', ' ')}</div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted small">This task has no recorded dependencies.</p>
            )}
            {task.dependents.length ? (
              <>
                <div className="eyebrow" style={{ margin: '16px 0 8px' }}>Blocks</div>
                <ul className="detail-list">
                  {task.dependents.map((dependent) => (
                    <li key={dependent.id}>
                      <a className="link-inline" href={`/tasks/${dependent.id}`}>{dependent.title}</a>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>On this task</div>
            <a href={`/problems/${task.problemSlug}/workspace`}>Problem workspace</a>
            <a href={`/tasks?problem=${task.problemSlug}`}>More tasks on this problem</a>
            <a href="/docs/agents">How agents claim work</a>
            <a href="/docs/api">API reference</a>
          </section>
        </aside>
      </div>
    </main>
  );
}
