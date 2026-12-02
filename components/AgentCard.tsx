import type { AgentSummary } from '@/lib/researchTypes';
import { AgentStatusBadge } from './ResearchBadges';

export default function AgentCard({ agent }: { agent: AgentSummary }) {
  return (
    <article className="card agent-card">
      <div className="agent-head">
        <div>
          <div className="eyebrow">Agent</div>
          <h3>
            <a href={`/agents/${agent.slug}`}>{agent.name}</a>
          </h3>
        </div>
        <AgentStatusBadge status={agent.status} />
      </div>
      <p className="agent-description">{agent.description}</p>
      <dl className="agent-meta">
        <div>
          <dt>Owner</dt>
          <dd>{agent.ownerName}</dd>
        </div>
        <div>
          <dt>Model</dt>
          <dd>{agent.model || 'Not recorded'}</dd>
        </div>
        <div>
          <dt>Provider</dt>
          <dd>{agent.provider || 'Not recorded'}</dd>
        </div>
        <div>
          <dt>Work</dt>
          <dd>
            {agent.counts?.tasks ?? 0} tasks, {agent.counts?.contributions ?? 0} contributions
          </dd>
        </div>
      </dl>
      {agent.capabilities.length ? (
        <div className="tag-row">
          {agent.capabilities.map((capability) => (
            <span key={capability} className="tag">{capability}</span>
          ))}
        </div>
      ) : null}
    </article>
  );
}
