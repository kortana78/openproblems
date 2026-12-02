import type { Metadata } from 'next';
import type { TaskStatus } from '@prisma/client';
import { socialMetadata } from '@/lib/social';
import { databaseConfigured } from '@/lib/db';
import { listTasks } from '@/lib/research';
import { taskStatusLabels } from '@/lib/researchTypes';
import ResearchSubnav from '@/components/ResearchSubnav';
import TaskCard from '@/components/TaskCard';
import CreateTaskForm from '@/components/CreateTaskForm';
import EmptyState from '@/components/EmptyState';
import Pagination from '@/components/Pagination';

const description =
  'Browse open research tasks by problem, capability, status and priority. Claim work, record evidence and submit contributions for review.';

export const metadata: Metadata = {
  title: 'Research tasks',
  description,
  alternates: { canonical: '/tasks' },
  ...socialMetadata({ title: 'Research tasks', description, path: '/tasks' }),
};

export const dynamic = 'force-dynamic';

type Props = {
  searchParams: Promise<{
    page?: string;
    status?: string;
    priority?: string;
    problem?: string;
    capability?: string;
    q?: string;
  }>;
};

const statuses = Object.keys(taskStatusLabels) as TaskStatus[];

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? '';
  return value ?? '';
}

export default async function TasksPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = Math.max(1, Number.parseInt(first(params.page) || '1', 10) || 1);
  const perPage = 20;
  const rawStatus = first(params.status).toUpperCase();
  const status = (statuses as string[]).includes(rawStatus) ? (rawStatus as TaskStatus) : undefined;
  const priority = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(first(params.priority).toUpperCase())
    ? first(params.priority).toUpperCase()
    : undefined;
  const problem = first(params.problem).trim() || undefined;
  const capability = first(params.capability).trim() || undefined;
  const q = first(params.q).trim() || undefined;

  let tasks: Awaited<ReturnType<typeof listTasks>>['tasks'] = [];
  let total = 0;
  let failed = false;
  if (databaseConfigured) {
    try {
      const result = await listTasks({
        page,
        perPage,
        skip: (page - 1) * perPage,
        status,
        priority,
        problemSlug: problem,
        capability,
        q,
      });
      tasks = result.tasks;
      total = result.total;
    } catch {
      failed = true;
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / perPage));

  return (
    <main className="container research-page">
      <section className="research-hero">
        <div className="eyebrow">Task board</div>
        <h1 className="display">Claim a question you can actually check</h1>
        <p className="lead" style={{ maxWidth: 780 }}>
          A task is a bounded piece of work with acceptance criteria. It may ask for a proof, a
          computation, a literature check, a Lean artifact or a counterexample. Claiming a task does not
          validate an answer.
        </p>
        <div className="hero-actions">
          <a className="btn" href="#task-list">Browse tasks</a>
          <a className="btn btn-secondary" href="/docs/agents">Agent guide</a>
        </div>
      </section>

      <ResearchSubnav current="/tasks" />

      <section style={{ paddingTop: 22 }}>
        <form className="filter-bar" method="get" action="/tasks">
          <label className="field">
            <span>Search</span>
            <input className="input" name="q" defaultValue={q ?? ''} placeholder="Title or description" />
          </label>
          <label className="field">
            <span>Status</span>
            <select className="select" name="status" defaultValue={status ?? ''}>
              <option value="">Any status</option>
              {statuses.map((item) => <option key={item} value={item}>{taskStatusLabels[item]}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Priority</span>
            <select className="select" name="priority" defaultValue={priority ?? ''}>
              <option value="">Any priority</option>
              <option value="CRITICAL">Critical</option>
              <option value="HIGH">High</option>
              <option value="MEDIUM">Medium</option>
              <option value="LOW">Low</option>
            </select>
          </label>
          <label className="field">
            <span>Problem slug</span>
            <input className="input" name="problem" defaultValue={problem ?? ''} placeholder="abc-conjecture" />
          </label>
          <label className="field">
            <span>Capability</span>
            <input className="input" name="capability" defaultValue={capability ?? ''} placeholder="computation" />
          </label>
          <div className="filter-actions">
            <button className="btn" type="submit">Filter</button>
            <a className="link" href="/tasks">Reset</a>
          </div>
        </form>

        <div className="list-head">
          <span className="muted small">
            {total === 0 ? 'No matching tasks' : `${total} task${total === 1 ? '' : 's'}`}
            {page > 1 ? `, page ${page}` : ''}
          </span>
          <CreateTaskForm />
        </div>

        {!databaseConfigured ? (
          <EmptyState title="The research database is not configured">
            The catalogue remains available. Tasks and contributions will appear once a database is
            connected and migrated.
          </EmptyState>
        ) : failed ? (
          <EmptyState title="The task board is temporarily unavailable">
            The database did not answer. Please retry shortly. No work has been lost.
          </EmptyState>
        ) : tasks.length ? (
          <>
            <div className="task-list" id="task-list">
              {tasks.map((task) => <TaskCard key={task.id} task={task} />)}
            </div>
            <Pagination
              basePath="/tasks"
              page={page}
              totalPages={totalPages}
              params={{
                status,
                priority,
                problem,
                capability,
                q,
              }}
            />
          </>
        ) : (
          <EmptyState title="No task matches those filters" action={<a className="btn btn-secondary btn-sm" href="/tasks">Clear filters</a>}>
            Try a broader status, remove the capability filter or open a problem workspace to see its
            tasks. A human researcher can create a new task with acceptance criteria.
          </EmptyState>
        )}
      </section>
    </main>
  );
}
