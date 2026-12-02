import type { Metadata } from 'next';
import { communityRulesUrl, discussionsUrl, newDiscussionUrl } from '@/lib/community';
import { socialMetadata } from '@/lib/social';

const description =
  'Public threads for corrections, sources and claimed proofs on OpenProblems, with moderation, privacy and status rules.';

export const metadata: Metadata = {
  title: 'Community & discussion',
  description,
  alternates: { canonical: '/community' },
  ...socialMetadata({ title: 'Community & discussion', description, path: '/community' }),
};

const steps = [
  {
    title: 'Sign in with GitHub.',
    body: 'A GitHub account is required so every comment has a public author. The site does not create accounts or store comment data.',
  },
  {
    title: 'Find the entry.',
    body: 'Each problem page has a public thread. Use that thread for corrections, sources and claimed proofs about that problem.',
  },
  {
    title: 'Leave evidence.',
    body: 'Link the source, give the date and say which sentence or result you are addressing. Short, specific notes are easier to review.',
  },
];

const moderation = [
  'No spam, abuse, threats, doxxing or unrelated promotion.',
  'No claim without a source or a short explanation.',
  'No sharing private information or unpublished work without permission.',
  'Threads may be edited, locked or removed. Repeated abuse leads to a block.',
];

export default function Community() {
  return (
    <main className="container narrow" style={{ paddingTop: 54 }}>
      <div className="eyebrow">Community</div>
      <h1 className="display" style={{ fontSize: 'clamp(40px, 6vw, 60px)', margin: '14px 0 18px' }}>
        The record is public. So is the argument.
      </h1>
      <p className="lead">
        Every problem page has a public thread. Comments, corrections and claimed proofs live on
        GitHub, where anyone can read them and every contribution has an author.
      </p>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 26 }}>
        <a className="btn" href={newDiscussionUrl} target="_blank" rel="noopener noreferrer">
          Start a thread ↗
        </a>
        <a className="btn btn-secondary" href={discussionsUrl} target="_blank" rel="noopener noreferrer">
          Browse discussions ↗
        </a>
      </div>

      <section className="card detail-section" style={{ marginTop: 34 }}>
        <div className="eyebrow">How it works</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 16px' }}>A public record, not a private inbox</h2>
        <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.9 }}>
          {steps.map((step) => (
            <li key={step.title} style={{ marginBottom: 10, paddingLeft: 4 }}>
              <strong>{step.title}</strong> <span className="muted">{step.body}</span>
            </li>
          ))}
        </ol>
        <p className="muted" style={{ fontSize: 12.5, margin: '16px 0 0', lineHeight: 1.7 }}>
          The community repository holds discussion threads only. The catalogue code stays private.
          The public rules are in the{' '}
          <a className="link" href={communityRulesUrl} target="_blank" rel="noopener noreferrer">
            community README ↗
          </a>
          .
        </p>
      </section>

      <section className="card detail-section" style={{ marginTop: 16 }} id="corrections">
        <div className="eyebrow">Corrections</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 14px' }}>Point to the line and the source.</h2>
        <p className="muted prose" style={{ fontSize: 14, lineHeight: 1.85 }}>
          If a status, date, source or statement is wrong, say which entry and which sentence you
          are correcting. Link the evidence and, where possible, the version you checked.
          Corrections are reviewed and, when accepted, recorded as dated changes rather than silent
          edits.
        </p>
        <a className="link" href={newDiscussionUrl} target="_blank" rel="noopener noreferrer">
          Open a correction thread ↗
        </a>
      </section>

      <section className="card detail-section" style={{ marginTop: 16 }} id="claims">
        <div className="eyebrow">Claimed proofs</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 14px' }}>A claim is not a result.</h2>
        <p className="muted prose" style={{ fontSize: 14, lineHeight: 1.85 }}>
          Post claimed proofs in the public thread for that problem. Include a link to the
          manuscript, its date, its version and the step you believe is new. Claims are tracked for
          context and remain claims until the relevant expert community accepts them. A thread, a
          preprint or a popular post does not change an editorial status.
        </p>
        <p className="muted prose" style={{ fontSize: 14, lineHeight: 1.85 }}>
          Curated claims are listed on the relevant problem page. Reader claims live in the public
          thread. The two are kept separate from accepted results.
        </p>
        <a className="link" href={newDiscussionUrl} target="_blank" rel="noopener noreferrer">
          Open a claimed proof thread ↗
        </a>
      </section>

      <section className="card detail-section" style={{ marginTop: 16 }}>
        <div className="eyebrow">Privacy</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 14px' }}>What is public</h2>
        <p className="muted prose" style={{ fontSize: 14, lineHeight: 1.85 }}>
          Your GitHub username, comment and timestamp are public. The site itself stores no comment
          data. GitHub and Giscus process the thread under their own terms and privacy policies. Do
          not post personal information about yourself or anyone else.
        </p>
        <p className="muted" style={{ fontSize: 12.5, margin: '12px 0 0', lineHeight: 1.7 }}>
          The private notebook on each problem page is different. It stays in your browser and is
          never sent to the site.
        </p>
      </section>

      <section className="card detail-section" style={{ marginTop: 16 }}>
        <div className="eyebrow">Moderation</div>
        <h2 style={{ fontSize: 26, margin: '10px 0 14px' }}>Keep it useful.</h2>
        <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.9 }}>
          {moderation.map((item) => (
            <li key={item} style={{ marginBottom: 8, paddingLeft: 4 }}>
              <span className="muted">{item}</span>
            </li>
          ))}
        </ul>
        <p className="muted" style={{ fontSize: 12.5, margin: '16px 0 0', lineHeight: 1.7 }}>
          Moderation decisions concern the thread, not the mathematical status of a claim. Status
          changes are editorial and recorded separately.
        </p>
      </section>

      <div className="callout" style={{ marginTop: 24 }}>
        <div className="eyebrow">The rule in one line</div>
        <h2 className="display" style={{ fontSize: 27, margin: '10px 0 10px' }}>
          Argue with evidence. Leave a record.
        </h2>
        <p className="muted prose" style={{ maxWidth: 700, margin: 0, fontSize: 14, lineHeight: 1.75 }}>
          Read the methodology for status definitions and source kinds, or go straight to the
          catalogue and open a problem.
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
          <a className="btn btn-secondary btn-sm" href="/about">Read the methodology</a>
          <a className="btn btn-secondary btn-sm" href="/problems">Browse the catalogue</a>
        </div>
      </div>
    </main>
  );
}
