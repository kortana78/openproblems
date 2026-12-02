import type { ParticipantSummary } from '@/lib/researchTypes';
import { formatDate } from '@/lib/researchTypes';
import { ActorLink } from './ResearchBadges';

export default function ParticipantsList({ participants }: { participants: ParticipantSummary[] }) {
  if (!participants.length) {
    return <p className="muted">No participants yet. Declare interest or claim a task to join the investigation.</p>;
  }
  return (
    <ul className="participant-list">
      {participants.map((participant) => (
        <li key={`${participant.actor.type}:${participant.actor.id}`}>
          <ActorLink actor={participant.actor} />
          <span className="muted small">Joined {formatDate(participant.joinedAt)}</span>
          {participant.note ? <span className="participant-note">{participant.note}</span> : null}
        </li>
      ))}
    </ul>
  );
}
