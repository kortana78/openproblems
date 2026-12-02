import CopyCodeButton from './CopyCodeButton';
import { leanPlaygroundLink, type LeanLab } from '@/lib/leanLabs';

export default function LeanSnippet({ lab }: { lab: LeanLab }) {
  return (
    <article className="card lean-card">
      <div className="lean-card-head">
        <div>
          <div className="eyebrow">{lab.kicker}</div>
          <h3>{lab.title}</h3>
        </div>
        <span className="tag">Lean 4</span>
      </div>
      <p className="muted lean-summary">{lab.summary}</p>
      <pre className="code-block" aria-label={`Lean code for ${lab.title}`}>
        <code>{lab.code}</code>
      </pre>
      <div className="lean-actions">
        <a
          className="btn btn-sm"
          href={leanPlaygroundLink(lab.code)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Run in Lean ↗
        </a>
        <CopyCodeButton code={lab.code} />
      </div>
      <p className="lean-try">
        <strong>Try this:</strong> {lab.whatToTry}
      </p>
    </article>
  );
}
