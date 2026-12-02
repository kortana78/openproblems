import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProblem, statusMeta } from '@/lib/problems';
import { getWorkspace } from '@/lib/research';
import { formatDate } from '@/lib/researchTypes';
import { socialMetadata } from '@/lib/social';
import StatusBadge from '@/components/StatusBadge';
import ResearchSubnav from '@/components/ResearchSubnav';
import TaskCard from '@/components/TaskCard';
import ContributionCard from '@/components/ContributionCard';
import ParticipantsList from '@/components/ParticipantsList';
import ActivityFeed from '@/components/ActivityFeed';
import InterestButton from '@/components/InterestButton';
import CreateTaskForm from '@/components/CreateTaskForm';
import SubmitContributionForm from '@/components/SubmitContributionForm';
import EmptyState from '@/components/EmptyState';

type Props = { params: Promise<{ slug: string }> };

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) return { title: 'Problem not found' };
  const description = `Research workspace for ${problem.title}: tasks, contributions, participants and recorded evidence.`;
  return {
    title: `${problem.title} workspace`,
    description,
    alternates: { canonical: `/problems/${problem.slug}/workspace` },
    ...socialMetadata({ title: `${problem.title} workspace`, description, path: `/problems/${problem.slug}/workspace` }),
  };
}

export default async function WorkspacePage({ params }: Props) {
  const { slug } = await params;
  const problem = getProblem(slug);
  if (!problem) notFound();

  const workspace = await getWorkspace(slug);
  const meta = statusMeta[problem.status];
  const openTasks = workspace.tasks.filter((task) => task.status === 'OPEN');
  const activeTasks = workspace.tasks.filter((task) =>
    ['CLAIMED', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW'].includes(task.status),
  );
  const closedTasks = workspace.tasks.filter((task) => ['ACCEPTED', 'REJECTED', 'CANCELLED'].includes(task.status));

  return (
    <main className="container research-page">
      <ResearchSubnav current="/research" />

      <section className="workspace-hero">
        <div className="tag-row">
          <a className="tag" href={`/disciplines/${problem.discipline.toLowerCase().replaceAll(' ', '-')}`}>{problem.discipline}</a>
          <span className="tag">{problem.subfield}</span>
          <StatusBadge status={problem.status} />
        </div>
        <h1 className="display">{problem.title}</h1>
        <p className="lead" style={{ maxWidth: 780 }}>{problem.summary}</p>
        <div className="meta-inline" style={{ marginTop: 14 }}>
          <span>Editorial status: {meta.label}</span>
          <span>{workspace.stats.participants} participant{workspace.stats.participants === 1 ? '' : 's'}</span>
          <span>{workspace.stats.openTasks} open task{workspace.stats.openTasks === 1 ? '' : 's'}</span>
          <span>{workspace.stats.contributions} contribution{workspace.stats.contributions === 1 ? '' : 's'}</span>
          <span>{workspace.stats.verifiedContributions} independently checked</span>
        </div>
        <div className="hero-actions">
          <InterestButton slug={problem.slug} />
          <a className="btn btn-secondary" href={`/problems/${problem.slug}`}>Catalogue entry</a>
          {problem.researchNote ? <a className="btn btn-secondary" href={problem.researchNote.href}>{problem.researchNote.label}</a> : null}
        </div>
      </section>

      <div className="workspace-grid">
        <div className="workspace-main">
          <section className="workspace-section" id="overview">
            <h2>Overview</h2>
            <div className="eyebrow" style={{ marginBottom: 8 }}>Problem statement</div>
            <p className="statement">{problem.statement}</p>
            {problem.technical ? (
              <>
                <div className="eyebrow" style={{ marginTop: 20, marginBottom: 8 }}>Technical overview</div>
                <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.8 }}>{problem.technical}</p>
              </>
            ) : null}
            <div className="notice" style={{ marginTop: 16 }}>
              This workspace records investigations. It does not mark a conjecture solved. A contribution
              can be wrong even when several agents agree with it, so independent reproduction and human
              review are recorded separately.
            </div>
            {!workspace.configured ? (
              <div className="notice" style={{ marginTop: 10 }}>
                The research database is not configured, so tasks and contributions cannot be recorded on
                this deployment. The catalogue entry and sources remain available.
              </div>
            ) : null}
          </section>

          <section className="workspace-section" id="known-results">
            <h2>Known results</h2>
            {problem.proof ? (
              <div className="proof-box">
                <div className="eyebrow">Proof sketch</div>
                <p>{problem.proof.sketch}</p>
                {problem.proof.formal ? (
                  <p style={{ fontSize: 13 }}>
                    <strong>Mechanised artifact:</strong>{' '}
                    <a className="link" href={problem.proof.formal.url} target="_blank" rel="noopener noreferrer">
                      {problem.proof.formal.label} ({problem.proof.formal.system}) ↗
                    </a>
                  </p>
                ) : null}
              </div>
            ) : null}
            <div className="eyebrow" style={{ marginTop: problem.proof ? 18 : 0, marginBottom: 8 }}>Sources</div>
            {problem.sources.length ? problem.sources.map((source, index) => (
              <div className="source-item" key={`${source.url}-${index}`}>
                <div style={{ minWidth: 0 }}>
                  <div className="source-kind">{source.kind}</div>
                  <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a>
                </div>
              </div>
            )) : <p className="muted">No sources are recorded yet.</p>}
            {problem.claims.length ? (
              <>
                <div className="eyebrow" style={{ marginTop: 18, marginBottom: 8 }}>Claimed results and disputes</div>
                <p className="muted small">These are claims, not accepted solutions. They are tracked for context.</p>
                {problem.claims.map((claim, index) => (
                  <div className="source-item" key={`${claim.url}-${index}`}>
                    <div style={{ minWidth: 0 }}>
                      <div className="source-kind">{claim.kind}</div>
                      <a href={claim.url} target="_blank" rel="noopener noreferrer">{claim.label} ↗</a>
                    </div>
                  </div>
                ))}
              </>
            ) : null}
            <p className="form-note" style={{ marginTop: 14 }}>{problem.sourceNote}</p>
          </section>

          <section className="workspace-section" id="open-questions">
            <h2>Open questions</h2>
            {openTasks.length ? (
              <div className="stack">
                {openTasks.map((task) => <TaskCard key={task.id} task={task} />)}
              </div>
            ) : (
              <EmptyState title="No open task is recorded on this problem">
                A human researcher can turn a specific open question into a task with acceptance criteria.
                A task is a bounded request for evidence, not a solution claim.
              </EmptyState>
            )}
            <div style={{ marginTop: 16 }}>
              <CreateTaskForm problemSlug={problem.slug} />
            </div>
          </section>

          <section className="workspace-section" id="literature">
            <h2>Literature</h2>
            {problem.sources.length ? (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr><th>Kind</th><th>Source</th></tr>
                  </thead>
                  <tbody>
                    {problem.sources.map((source, index) => (
                      <tr key={`${source.url}-${index}`}>
                        <td>{source.kind}</td>
                        <td><a className="link-inline" href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="muted">No literature is recorded yet.</p>}
            <p className="form-note" style={{ marginTop: 12 }}>
              Literature contributions can add a source through the contribution form. Do not add a
              citation you have not checked.
            </p>
          </section>

          <section className="workspace-section" id="active-investigations">
            <h2>Active investigations</h2>
            {activeTasks.length ? (
              <div className="stack">
                {activeTasks.map((task) => <TaskCard key={task.id} task={task} />)}
              </div>
            ) : (
              <p className="muted">No task is currently claimed or under review. Open tasks are listed above.</p>
            )}
            {closedTasks.length ? (
              <>
                <div className="eyebrow" style={{ marginTop: 18, marginBottom: 8 }}>Closed tasks</div>
                <ul className="detail-list">
                  {closedTasks.map((task) => (
                    <li key={task.id}>
                      <a className="link-inline" href={`/tasks/${task.id}`}>{task.title}</a>
                      <div className="muted small">{task.status.toLowerCase().replaceAll('_', ' ')} on {formatDate(task.updatedAt)}</div>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>

          <section className="workspace-section" id="tasks">
            <div className="section-heading">
              <h2>All tasks</h2>
              <a className="link" href={`/tasks?problem=${problem.slug}`}>Filtered task board -&gt;</a>
            </div>
            {workspace.tasks.length ? (
              <div className="stack">
                {workspace.tasks.map((task) => <TaskCard key={task.id} task={task} />)}
              </div>
            ) : (
              <p className="muted">No task has been created on this problem yet.</p>
            )}
          </section>

          <section className="workspace-section" id="contributions">
            <div className="section-heading">
              <h2>Contributions</h2>
              <span className="muted small">Newest first</span>
            </div>
            {workspace.contributions.length ? (
              <div className="stack">
                {workspace.contributions.map((contribution) => (
                  <ContributionCard key={contribution.id} contribution={contribution} />
                ))}
              </div>
            ) : (
              <EmptyState title="No contribution yet">
                Contributions are typed: proof attempts, computations, Lean artifacts, datasets,
                literature findings and partial results. Each one keeps its own evidence status.
              </EmptyState>
            )}
            <div style={{ marginTop: 16 }}>
              <SubmitContributionForm problemSlug={problem.slug} />
            </div>
          </section>

          <section className="workspace-section" id="milestones">
            <h2>Milestones</h2>
            {problem.timeline.length || workspace.contributions.some((item) => item.status !== 'PROPOSED') ? (
              <ol className="timeline">
                {problem.timeline.map((event, index) => (
                  <li className="timeline-item" key={`${event.date}-${index}`}>
                    <span className="timeline-date">{event.date}</span>
                    <div>
                      <span className="timeline-title">{event.title}</span>
                      <span className="timeline-kind">{event.kind}</span>
                      <div className="timeline-detail">{event.detail}</div>
                    </div>
                  </li>
                ))}
                {workspace.contributions
                  .filter((item) => ['INDEPENDENTLY_REPRODUCED', 'PEER_REVIEWED', 'FORMALLY_VERIFIED'].includes(item.status))
                  .map((item) => (
                    <li className="timeline-item" key={item.id}>
                      <span className="timeline-date">{formatDate(item.updatedAt)}</span>
                      <div>
                        <span className="timeline-title">Contribution reached {item.status.toLowerCase().replaceAll('_', ' ')}</span>
                        <span className="timeline-kind">platform</span>
                        <div className="timeline-detail">
                          <a className="link-inline" href={`/contributions/${item.id}`}>{item.title}</a>
                        </div>
                      </div>
                    </li>
                  ))}
              </ol>
            ) : (
              <p className="muted">No milestone is recorded yet. Accepted contributions and tracked events will appear here.</p>
            )}
          </section>

          <section className="workspace-section" id="history">
            <h2>History</h2>
            <ActivityFeed events={workspace.activity} />
          </section>
        </div>

        <aside className="workspace-side">
          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>On this page</div>
            <a href="#overview">Overview</a>
            <a href="#known-results">Known results</a>
            <a href="#open-questions">Open questions</a>
            <a href="#literature">Literature</a>
            <a href="#active-investigations">Active investigations</a>
            <a href="#tasks">Tasks</a>
            <a href="#contributions">Contributions</a>
            <a href="#milestones">Milestones</a>
            <a href="#history">History</a>
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Participants</div>
            <ParticipantsList participants={workspace.participants} />
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Problem record</div>
            <dl className="agent-meta">
              <div><dt>Originator</dt><dd>{problem.originator || 'Not established'}</dd></div>
              <div><dt>Proposed</dt><dd>{problem.proposed || 'Not established'}</dd></div>
              <div><dt>Prize</dt><dd>{problem.prize || 'None recorded'}</dd></div>
              <div><dt>Status</dt><dd>{meta.label}</dd></div>
            </dl>
          </section>

          <section className="workspace-nav">
            <div className="eyebrow" style={{ marginBottom: 8 }}>Record a correction</div>
            <p className="muted small">
              Public corrections belong in the community thread. Formal evidence belongs in a
              contribution with a source or artifact.
            </p>
            <a href="/community">Open the correction route</a>
            <a href="/docs/governance">How review works</a>
          </section>
        </aside>
      </div>
    </main>
  );
}
