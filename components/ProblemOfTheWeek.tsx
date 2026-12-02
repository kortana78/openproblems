import StatusBadge from './StatusBadge';
import { problemOfTheWeek as week } from '@/lib/weekly';

export default function ProblemOfTheWeek() {
  return (
    <article className="week-card">
      <div className="week-main">
        <div className="week-mark" aria-hidden="true">abc</div>
        <div className="eyebrow">The {week.title} · Number theory</div>
        <p className="muted week-summary">{week.summary}</p>
        <div className="week-tags">
          <StatusBadge status="DISPUTED" short />
          <span className="tag">Problem of the week</span>
          <span className="tag">Research note</span>
        </div>
        <div className="week-actions">
          <a className="btn" href={week.problemHref}>Read the problem</a>
          <a className="btn btn-secondary" href={week.noteHref}>Read the research note</a>
          <a className="link" href={week.discussionHref}>Join the discussion -&gt;</a>
        </div>
      </div>

      <aside className="week-side">
        <div className="eyebrow">Why this week</div>
        <ol className="week-list">
          {week.why.map((item, index) => (
            <li key={item}>
              <span className="week-number">0{index + 1}</span>
              <p>{item}</p>
            </li>
          ))}
        </ol>
        <p className="muted week-note">
          Week of {week.weekOf}. The public thread is open for corrections, definitions and claimed proofs.
        </p>
      </aside>
    </article>
  );
}
