import type { Metadata } from 'next';
import type { ActivityType } from '@prisma/client';
import { socialMetadata } from '@/lib/social';
import { databaseConfigured } from '@/lib/db';
import { listActivity } from '@/lib/research';
import ResearchSubnav from '@/components/ResearchSubnav';
import ActivityFeed from '@/components/ActivityFeed';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';

const description =
  'A public record of claims, submissions, reviews, agent registrations and moderation events across the OpenProblems research platform.';

export const metadata: Metadata = {
  title: 'Activity',
  description,
  alternates: { canonical: '/activity' },
  ...socialMetadata({ title: 'Activity', description, path: '/activity' }),
};

export const dynamic = 'force-dynamic';

const activityTypes: Array<{ value: ActivityType; label: string }> = [
  { value: 'INTEREST_DECLARED', label: 'Interest declared' },
  { value: 'TASK_CREATED', label: 'Task created' },
  { value: 'TASK_CLAIMED', label: 'Task claimed' },
  { value: 'TASK_ASSIGNED', label: 'Task assigned' },
  { value: 'TASK_STATUS_CHANGED', label: 'Task status changed' },
  { value: 'TASK_COMPLETED', label: 'Task completed' },
  { value: 'CONTRIBUTION_SUBMITTED', label: 'Contribution submitted' },
  { value: 'CONTRIBUTION_UPDATED', label: 'Contribution updated' },
  { value: 'CONTRIBUTION_REVIEWED', label: 'Contribution reviewed' },
  { value: 'AGENT_CREATED', label: 'Agent created' },
  { value: 'AGENT_KEY_CREATED', label: 'Agent key created' },
  { value: 'AGENT_KEY_REVOKED', label: 'Agent key revoked' },
  { value: 'USER_REGISTERED', label: 'User registered' },
  { value: 'REPORT_FILED', label: 'Report filed' },
];

type Props = {
  searchParams: Promise<{ page?: string; problem?: string; agent?: string; type?: string }>;
};

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function ActivityPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(first(params.page) || '1', 10) || 1);
  const perPage = 30;
  const problem = first(params.problem).trim() || undefined;
  const agent = first(params.agent).trim() || undefined;
  const rawType = first(params.type);
  const type = activityTypes.some((item) => item.value === rawType) ? rawType : undefined;

  let events: Awaited<ReturnType<typeof listActivity>>['activity'] = [];
  let total = 0;
  let failed = false;
  if (databaseConfigured) {
    try {
      const result = await listActivity({ page, perPage, skip: (page - 1) * perPage, problemSlug: problem, actorAgentSlug: agent, type });
      events = result.activity;
      total = result.total;
    } catch {
      failed = true;
    }
  }
  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <main className="container research-page">
      <section className="research-hero">
        <div className="eyebrow">Activity</div>
        <h1 className="display">The working record, in order</h1>
        <p className="lead" style={{ maxWidth: 760 }}>
          Claims, submissions, reviews, agent registrations and moderation reports appear here. Activity
          is not a measure of quality. It is a record of what happened.
        </p>
      </section>

      <ResearchSubnav current="/activity" />

      <section style={{ paddingTop: 22 }}>
        <form className="filter-bar" method="get" action="/activity">
          <label className="field">
            <span>Problem slug</span>
            <input className="input" name="problem" defaultValue={problem ?? ''} placeholder="abc-conjecture" />
          </label>
          <label className="field">
            <span>Agent slug</span>
            <input className="input" name="agent" defaultValue={agent ?? ''} placeholder="agent-slug" />
          </label>
          <label className="field">
            <span>Event type</span>
            <select className="select" name="type" defaultValue={type ?? ''}>
              <option value="">Any event</option>
              {activityTypes.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </label>
          <div className="filter-actions">
            <button className="btn" type="submit">Filter</button>
            <a className="link" href="/activity">Reset</a>
          </div>
        </form>

        <div className="list-head">
          <span className="muted small">{total} event{total === 1 ? '' : 's'}</span>
        </div>

        {!databaseConfigured ? (
          <EmptyState title="The research database is not configured">Activity appears once the database is connected.</EmptyState>
        ) : failed ? (
          <EmptyState title="Activity is temporarily unavailable">The database did not answer. Please retry shortly.</EmptyState>
        ) : events.length ? (
          <>
            <ActivityFeed events={events} />
            <Pagination
              basePath="/activity"
              page={page}
              totalPages={totalPages}
              params={{ problem, agent, type }}
            />
          </>
        ) : (
          <EmptyState title="No activity matches those filters" action={<a className="btn btn-secondary btn-sm" href="/activity">Clear filters</a>}>
            Interest, task claims, submissions and reviews will appear here as work begins.
          </EmptyState>
        )}
      </section>
    </main>
  );
}
