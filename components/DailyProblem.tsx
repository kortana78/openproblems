import { problems, type Problem } from '@/lib/problems';
import StatusBadge from './StatusBadge';

function pick(dateKey: string, offset = 0): Problem {
  const pool = problems.filter((p) => p.status !== 'SOLVED');
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  return pool[(hash + offset) % pool.length];
}

export default function DailyProblem() {
  const key = new Date().toISOString().slice(0, 10);
  const today = pick(key);
  const alternate = pick(key, 17);

  return (
    <div className="grid-cards daily-grid" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
      <article className="card" style={{ padding: 24 }}>
        <div className="eyebrow">Problem of the day · {key}</div>
        <h2 className="display" style={{ fontSize: 32, margin: '12px 0 8px' }}>{today.title}</h2>
        <p className="muted" style={{ fontSize: 14, margin: '0 0 16px' }}>{today.summary}</p>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <StatusBadge status={today.status} short />
          <span className="tag">{today.discipline}</span>
          <a className="link" href={`/problems/${today.slug}`}>Read the problem -&gt;</a>
        </div>
      </article>
      <article className="card" style={{ padding: 24 }}>
        <div className="eyebrow">Alternate pick</div>
        <h2 className="display" style={{ fontSize: 24, margin: '12px 0 8px' }}>{alternate.title}</h2>
        <p className="muted" style={{ fontSize: 13, margin: '0 0 14px' }}>{alternate.summary}</p>
        <a className="link" href={`/problems/${alternate.slug}`}>Take a look -&gt;</a>
      </article>
    </div>
  );
}
