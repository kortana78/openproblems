import type { Problem } from '@/lib/problems';
import StatusBadge from './StatusBadge';
import FollowButton from './FollowButton';
import { describeTag } from '@/lib/tagDescriptions';

export default function ProblemCard({ problem }: { problem: Problem }) {
  return (
    <article className="card card-hover problem-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'flex-start' }}>
        <span className="tag" title={describeTag(problem.discipline)}>{problem.discipline}</span>
        <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          {problem.monetaryAward && <span className="tag">Cash award</span>}
          <StatusBadge status={problem.status} short />
        </span>
      </div>
      <h3>{problem.title}</h3>
      <p>{problem.summary}</p>
      <div className="card-foot">
        <a className="link" href={`/problems/${problem.slug}`} aria-label={`View ${problem.title}`}>
          View problem <span aria-hidden="true">-&gt;</span>
        </a>
        <FollowButton slug={problem.slug} compact />
      </div>
    </article>
  );
}
