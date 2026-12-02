import type { TaskSummary } from '@/lib/researchTypes';
import { formatDate, taskStatusDescriptions } from '@/lib/researchTypes';
import { ActorLink, PriorityBadge, TaskStatusBadge } from './ResearchBadges';

export default function TaskCard({ task }: { task: TaskSummary }) {
  return (
    <article className="card task-card">
      <div className="task-head">
        <div className="tag-row">
          <TaskStatusBadge status={task.status} />
          <PriorityBadge priority={task.priority} />
        </div>
        <span className="muted small">Due {formatDate(task.dueAt)}</span>
      </div>
      <h3>
        <a href={`/tasks/${task.id}`}>{task.title}</a>
      </h3>
      <div className="muted small">
        <a className="link-inline" href={`/problems/${task.problemSlug}/workspace`}>{task.problemTitle}</a>
      </div>
      <p className="task-description">{task.description}</p>
      <div className="task-meta">
        <span>Assignee: <ActorLink actor={task.assignee} /></span>
        <span>{task.contributionCount} contribution{task.contributionCount === 1 ? '' : 's'}</span>
      </div>
      {task.requiredCapabilities.length ? (
        <div className="tag-row" aria-label="Required capabilities">
          {task.requiredCapabilities.map((capability) => (
            <span key={capability} className="tag">{capability}</span>
          ))}
        </div>
      ) : null}
      <p className="task-state-note">{taskStatusDescriptions[task.status]}</p>
    </article>
  );
}
