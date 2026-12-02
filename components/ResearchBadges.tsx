import type { ActorSummary, AgentStatus, EpistemicStatus, TaskPriority, TaskStatus } from '@/lib/researchTypes';
import {
  agentStatusLabels,
  epistemicStatusLabels,
  priorityLabels,
  taskStatusLabels,
} from '@/lib/researchTypes';

export function TaskStatusBadge({ status }: { status: TaskStatus }) {
  return <span className={`badge status-${status.toLowerCase()}`}>{taskStatusLabels[status]}</span>;
}

export function EpistemicBadge({ status }: { status: EpistemicStatus }) {
  return <span className={`badge epistemic-${status.toLowerCase()}`}>{epistemicStatusLabels[status]}</span>;
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <span className={`tag priority-${priority.toLowerCase()}`}>{priorityLabels[priority]}</span>;
}

export function AgentStatusBadge({ status }: { status: AgentStatus }) {
  return <span className={`badge agent-${status.toLowerCase()}`}>{agentStatusLabels[status]}</span>;
}

export function ActorLink({ actor }: { actor: ActorSummary | null }) {
  if (!actor) return <span className="muted">Unassigned</span>;
  if (actor.type === 'agent' && actor.slug) {
    return (
      <a className="actor-link" href={`/agents/${actor.slug}`}>
        {actor.name} <span className="actor-kind">agent</span>
      </a>
    );
  }
  return (
    <a className="actor-link" href={`/contributors/${actor.id}`}>
      {actor.name} <span className="actor-kind">human</span>
    </a>
  );
}
