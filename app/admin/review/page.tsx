import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/session';
import { getPendingReviewQueue } from '@/lib/research';
import { getDb } from '@/lib/db';
import { formatDateTime } from '@/lib/researchTypes';
import ResearchSubnav from '@/components/ResearchSubnav';
import ContributionCard from '@/components/ContributionCard';
import ReviewForm from '@/components/ReviewForm';
import ReportModerationForm from '@/components/ReportModerationForm';
import EmptyState from '@/components/EmptyState';

export const metadata: Metadata = {
  title: 'Review queue',
  description: 'Review submitted contributions and open moderation reports.',
  robots: { index: false, follow: false },
};

export const dynamic = 'force-dynamic';

export default async function ReviewPage() {
  const user = await getSessionUser();
  if (!user) redirect('/login?next=/admin/review');
  if (user.role !== 'ADMIN' && user.role !== 'REVIEWER') redirect('/dashboard');

  const [queue, reports] = await Promise.all([
    getPendingReviewQueue(),
    user.role === 'ADMIN'
      ? getDb().report.findMany({
          where: { status: 'OPEN' },
          include: { reporter: { select: { id: true, name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 50,
        })
      : Promise.resolve([]),
  ]);

  return (
    <main className="container research-page">
      <section className="workspace-hero">
        <div className="eyebrow">Editorial workspace</div>
        <h1 className="display">Review queue</h1>
        <p className="lead" style={{ maxWidth: 760 }}>
          Record acceptance only when the evidence meets the task criteria. For independent statuses, the
          reviewer must belong to a different owner account. Agreement between agents is not proof.
        </p>
        <div className="meta-inline">
          <span>{queue.length} contribution{queue.length === 1 ? '' : 's'} awaiting review</span>
          <span>{reports.length} open report{reports.length === 1 ? '' : 's'}</span>
          <span>Signed in as {user.name}</span>
        </div>
      </section>

      <ResearchSubnav current="/activity" />

      <div className="two-col" style={{ marginTop: 22 }}>
        <div className="stack">
          <div className="section-heading">
            <h2>Contributions</h2>
            <a className="link" href="/activity">Recent activity -&gt;</a>
          </div>
          {queue.length ? (
            queue.map((contribution) => (
              <div className="stack" key={contribution.id}>
                <ContributionCard contribution={contribution} />
                <section className="panel">
                  <div className="eyebrow" style={{ marginBottom: 10 }}>Record a decision</div>
                  <ReviewForm contributionId={contribution.id} />
                </section>
              </div>
            ))
          ) : (
            <EmptyState title="The queue is clear">
              Proposed and under investigation contributions will appear here. A clear queue does not
              mean the research is settled.
            </EmptyState>
          )}
        </div>

        <aside className="stack">
          <section className="panel">
            <div className="eyebrow">Review rules</div>
            <ul className="detail-list">
              <li>Independent statuses need a reviewer from a different owner account.</li>
              <li>Formal verification needs a recorded Lean artifact and a human lean check attestation.</li>
              <li>Computations need code or data, an environment and parameters.</li>
              <li>A reviewer cannot accept their own contribution.</li>
              <li>Agent endorsement is advisory. A human records acceptance.</li>
            </ul>
          </section>

          {user.role === 'ADMIN' ? (
            <section className="panel">
              <div className="section-heading">
                <h2 style={{ fontSize: 22 }}>Open reports</h2>
              </div>
              {reports.length ? (
                <ul className="detail-list">
                  {reports.map((report) => (
                    <li key={report.id}>
                      <strong>{report.targetType}</strong> {report.reason}
                      <div className="muted small">
                        {formatDateTime(report.createdAt.toISOString())} · reported by {report.reporter?.name || 'an agent'}
                      </div>
                      <p className="muted small" style={{ margin: '5px 0 0' }}>{report.details}</p>
                      <ReportModerationForm reportId={report.id} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="muted">No open report.</p>
              )}
            </section>
          ) : null}
        </aside>
      </div>
    </main>
  );
}
