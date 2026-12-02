import type { Metadata } from 'next';
import { problems } from '@/lib/problems';
import { leanLabs, leanPlayground, leanResources } from '@/lib/leanLabs';
import LeanSnippet from '@/components/LeanSnippet';
import PublicDiscussion from '@/components/PublicDiscussion';
import { socialMetadata, leanSocialImage } from '@/lib/social';

const description =
  'Try Lean 4 with short examples and see how formal verification works. Opens the official Lean playground with the code already loaded.';

export const metadata: Metadata = {
  title: 'Proof lab',
  description,
  alternates: { canonical: '/formal' },
  ...socialMetadata({
    title: 'Proof lab',
    description,
    path: '/formal',
    image: leanSocialImage,
  }),
};

export default function ProofLabPage() {
  const formalised = problems.flatMap((p) => {
    const formal = p.proof?.formal;
    return formal ? [{ problem: p, formal }] : [];
  });

  return (
    <main>
      <section className="container page-head">
        <div className="eyebrow">Formal verification</div>
        <h1 className="display">Proof lab</h1>
        <p className="lead" style={{ maxWidth: 760 }}>
          A proof assistant checks every step of an argument. Lean 4 is one of the most active systems,
          and it is increasingly used for research mathematics. The examples below open in the official
          Lean playground with the code already loaded.
        </p>
        <div className="hero-actions">
          <a className="btn" href="#examples">
            Try an example
          </a>
          <a
            className="btn btn-secondary"
            href={leanPlayground}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open the playground ↗
          </a>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 28 }}>
        <div className="callout">
          <div className="eyebrow">Read this first</div>
          <div className="lean-points">
            <div className="lean-point">
              <strong>What Lean checks</strong>
              <p className="muted">
                A proof against a formal statement, step by step, using the rules of the system.
              </p>
            </div>
            <div className="lean-point">
              <strong>What it does not check</strong>
              <p className="muted">
                Whether the formal statement matches the problem you had in mind. That translation
                needs human review.
              </p>
            </div>
            <div className="lean-point">
              <strong>What sorry means</strong>
              <p className="muted">
                A proof with sorry is incomplete. Lean accepts it with a warning because drafts need
                placeholders.
              </p>
            </div>
          </div>
          <p className="muted" style={{ fontSize: 12.5, margin: '18px 0 0', lineHeight: 1.7 }}>
            OpenProblems does not run Lean. The buttons open the official playground, where code is
            checked on Lean servers. Do not paste anything private.
          </p>
        </div>
      </section>

      <section id="examples" className="container section">
        <div className="section-head">
          <div>
            <div className="eyebrow">{leanLabs.length} small exercises</div>
            <h2 className="section-title">Try the checker</h2>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>
            Runs on live.lean-lang.org
          </span>
        </div>
        <div className="lean-grid">
          {leanLabs.map((lab) => (
            <LeanSnippet key={lab.id} lab={lab} />
          ))}
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 0 }}>
        <div className="detail-grid">
          <div>
            <div className="eyebrow">What it takes</div>
            <h2 className="section-title">Formalising an open problem</h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.8, marginTop: 12 }}>
              A formal proof is not a substitute for checking the problem statement. A solved
              problem needs three separate things.
            </p>
            <ol className="lean-steps">
              <li>
                <span className="lean-step-number">01</span>
                <div>
                  <strong>State the problem formally.</strong>
                  <p className="muted">
                    Every symbol and quantifier must be defined, including the domain and the meaning
                    of equality.
                  </p>
                </div>
              </li>
              <li>
                <span className="lean-step-number">02</span>
                <div>
                  <strong>Prove it.</strong>
                  <p className="muted">
                    The kernel checks each step against the rules of the system. A proof that uses
                    sorry does not count.
                  </p>
                </div>
              </li>
              <li>
                <span className="lean-step-number">03</span>
                <div>
                  <strong>Check the translation.</strong>
                  <p className="muted">
                    A proof of a different statement is not a solution. The formal statement must be
                    reviewed against the original problem.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          <div className="card" style={{ padding: 24, alignSelf: 'start' }}>
            <div className="eyebrow">For claimed proofs</div>
            <h3 style={{ fontSize: 24, margin: '10px 0 10px' }}>A machine check is evidence, not acceptance</h3>
            <p className="muted" style={{ fontSize: 13, lineHeight: 1.75, margin: 0 }}>
              A Lean proof can show that a formal statement follows from the definitions. It cannot
              show that the statement captures the intended problem, that the definitions are the
              standard ones, or that the proof has been reviewed by the relevant experts. This
              catalogue treats claims separately from accepted results for that reason.
            </p>
          </div>
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">In this catalogue</div>
            <h2 className="section-title">External formalisations</h2>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>
            {formalised.length} entries
          </span>
        </div>
        <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, maxWidth: 760, marginBottom: 18 }}>
          Some entries link to machine-checked formalisations of a result or its underlying
          definitions. A formalisation is listed separately from the editorial status of the problem.
        </p>
        <div className="lean-list">
          {formalised.map(({ problem, formal }) => (
            <div className="lean-list-item" key={problem.slug}>
              <div>
                <a className="link" href={`/problems/${problem.slug}`}>
                  {problem.title}
                </a>
                <div className="muted" style={{ fontSize: 12, marginTop: 3 }}>
                  {problem.discipline} · {problem.subfield}
                </div>
              </div>
              <a
                className="link"
                href={formal.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {formal.system} formalisation ↗
              </a>
            </div>
          ))}
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Go further</div>
            <h2 className="section-title">Lean resources</h2>
          </div>
        </div>
        <div className="lean-list">
          {leanResources.map((resource) => (
            <div className="lean-list-item" key={resource.url}>
              <div>
                <a
                  className="link"
                  href={resource.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {resource.label} ↗
                </a>
                <div className="muted" style={{ fontSize: 12, marginTop: 3, lineHeight: 1.6 }}>
                  {resource.note}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingTop: 0, paddingBottom: 20 }}>
        <PublicDiscussion term="Proof Lab" />
      </section>
    </main>
  );
}
