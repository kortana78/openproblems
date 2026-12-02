import type { Metadata } from 'next';
import { statusMeta, type Status } from '@/lib/problems';
import { socialMetadata } from '@/lib/social';

const description =
  'How OpenProblems discovers, verifies and categorises open questions, and what each editorial status means.';

export const metadata: Metadata = {
  title: 'About & methodology',
  description,
  alternates: { canonical: '/about' },
  ...socialMetadata({ title: 'About & methodology', description, path: '/about' }),
};

const steps = [
  ['Discover', 'Find candidate entries from reputable indexes, surveys and curated lists of open questions.'],
  ['Define', 'Resolve each candidate to a precise, testable problem statement.'],
  ['Source', 'Record sources, revision identifiers where available, references and retrieval dates.'],
  ['Verify', 'Check current status against authoritative sources and recent literature.'],
  ['Review', 'Publish only after human review; otherwise label the entry as pending or unknown.'],
  ['Track', 'Record later claims and status changes as dated events rather than silent overwrites.'],
];

export default function About() {
  return (
    <main className="container narrow" style={{ paddingTop: 54 }}>
      <div className="eyebrow">About the project</div>
      <h1 className="display" style={{ fontSize: 'clamp(40px, 6vw, 60px)', margin: '14px 0 18px' }}>
        A map of what we don&apos;t yet know.
      </h1>
      <p className="lead">
        OpenProblems is an independent catalogue of unresolved questions across human knowledge.
        Its goal is to make important open problems easier to discover, compare, study and track over time.
      </p>

      <section className="card detail-section" style={{ marginTop: 34 }}>
        <div className="eyebrow">Editorial methodology</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 20px' }}>How an entry gets published</h2>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.9 }}>
          {steps.map(([title, body]) => (
            <li key={title} style={{ marginBottom: 8, paddingLeft: 4 }}>
              <strong>{title}.</strong> <span className="muted">{body}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="card detail-section" style={{ marginTop: 16 }}>
        <div className="eyebrow">Status definitions</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 20px' }}>What our labels mean</h2>
        <div className="prose">
          {(Object.keys(statusMeta) as Status[]).map((s) => (
            <p key={s} style={{ display: 'flex', gap: 12, alignItems: 'baseline' }}>
              <span className={`badge ${statusMeta[s].className}`}>{statusMeta[s].label}</span>
              <span className="muted" style={{ fontSize: 13.5 }}>{statusMeta[s].description}</span>
            </p>
          ))}
        </div>
      </section>

      <section className="card detail-section" style={{ marginTop: 16 }}>
        <div className="eyebrow">Sources &amp; licensing</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 14px' }}>Discovery is not authority</h2>
        <p className="muted prose" style={{ fontSize: 14 }}>
          Indexes and surveys are used as discovery tools, not as final authorities on whether a problem
          remains open. We link to primary statements, preprints and reference works, and write our own short
          summaries in plain language. OpenProblems is independent and unaffiliated with any single publisher.
        </p>
      </section>

      <section className="card detail-section" style={{ marginTop: 16 }}>
        <div className="eyebrow">Source kinds and claims</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 14px' }}>How we label evidence</h2>
        <p className="muted prose" style={{ fontSize: 14 }}>
          Sources are tagged as primary, official, preprint, reference, news, X or encyclopedia. Mathematics
          entries draw on Clay Mathematics Institute statements, arXiv papers, MathWorld, LMFDB and
          established surveys alongside encyclopedic overviews. Claimed solutions are labelled as claims
          and shown in a separate section. They are never counted as accepted results. Claims are tracked
          through November 2026, including AI assisted claims such as the Alpoge and Claude note.
        </p>
        <p className="muted prose" style={{ fontSize: 14, marginTop: 12 }}>
          Where a problem has been settled, we include a short proof sketch. For a few results a fully
          mechanised proof exists in Lean, Coq or HOL Light, and we link to it. Tracking events are dated
          and shown on each problem page and in the global timeline.
        </p>
      </section>

      <div className="callout" style={{ marginTop: 24 }}>
        <div className="eyebrow">Start exploring</div>
        <h2 className="display" style={{ fontSize: 26, margin: '10px 0 12px' }}>Find a question worth your time.</h2>
        <a className="btn" href="/problems">Browse the catalogue -&gt;</a>
      </div>
    </main>
  );
}
