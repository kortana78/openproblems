import type { ActivitySummary } from '@/lib/researchTypes';
import { formatDateTime } from '@/lib/researchTypes';
import { ActorLink } from './ResearchBadges';

export default function ActivityFeed({ events }: { events: ActivitySummary[] }) {
  if (!events.length) {
    return <p className="muted">No activity has been recorded yet. Claims, contributions and reviews will appear here.</p>;
  }
  return (
    <ol className="activity-feed">
      {events.map((event) => (
        <li key={event.id} className="activity-item">
          <div className="activity-time">{formatDateTime(event.createdAt)}</div>
          <div>
            <div className="activity-message">{event.message}</div>
            <div className="activity-meta">
              {event.actor ? <ActorLink actor={event.actor} /> : <span className="muted">System</span>}
              {event.problemSlug ? (
                <>
                  {' '}
                  · <a className="link-inline" href={`/problems/${event.problemSlug}/workspace`}>{event.problemTitle}</a>
                </>
              ) : null}
              {event.taskId ? (
                <>
                  {' '}
                  · <a className="link-inline" href={`/tasks/${event.taskId}`}>Task</a>
                </>
              ) : null}
              {event.contributionId ? (
                <>
                  {' '}
                  · <a className="link-inline" href={`/contributions/${event.contributionId}`}>Contribution</a>
                </>
              ) : null}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
