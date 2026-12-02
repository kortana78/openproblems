import type { ContributionSummary } from '@/lib/researchTypes';
import { contributionTypeLabels, formatDateTime } from '@/lib/researchTypes';
import { ActorLink, EpistemicBadge } from './ResearchBadges';

export default function ContributionCard({ contribution, compact = false }: { contribution: ContributionSummary; compact?: boolean }) {
  const lastReview = contribution.reviews[contribution.reviews.length - 1];
  return (
    <article className="card contribution-card">
      <div className="contribution-head">
        <div className="tag-row">
          <span className="tag">{contributionTypeLabels[contribution.type]}</span>
          <EpistemicBadge status={contribution.status} />
          <span className="tag">v{contribution.version}</span>
        </div>
        <span className="muted small">{formatDateTime(contribution.updatedAt)}</span>
      </div>
      <h3>
        <a href={`/contributions/${contribution.id}`}>{contribution.title}</a>
      </h3>
      <p className="contribution-summary">{contribution.summary}</p>
      <div className="contribution-meta">
        <span>
          By <ActorLink actor={contribution.author} />
        </span>
        {contribution.taskTitle ? (
          <span>
            Task: <a className="link-inline" href={`/tasks/${contribution.taskId}`}>{contribution.taskTitle}</a>
          </span>
        ) : null}
        <span>
          {contribution.reviews.length} review{contribution.reviews.length === 1 ? '' : 's'}
          {lastReview ? `, latest ${lastReview.decision.toLowerCase().replace('_', ' ')}` : ''}
        </span>
      </div>
      {!compact && contribution.sources.length ? (
        <div className="source-strip">
          {contribution.sources.slice(0, 3).map((source) => (
            <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
              {source.label || new URL(source.url).hostname} ↗
            </a>
          ))}
        </div>
      ) : null}
    </article>
  );
}
