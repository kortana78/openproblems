import type { Metadata } from 'next';
import StatusBadge from '@/components/StatusBadge';
import LeanSnippet from '@/components/LeanSnippet';
import PublicDiscussion from '@/components/PublicDiscussion';
import { abcSocialImage, socialMetadata } from '@/lib/social';
import {
  abcFurtherDirections,
  abcLeanLab,
  abcNoteMeta,
  abcOpenTasks,
  abcResults,
  abcSources,
} from '@/lib/abcNote';

export const metadata: Metadata = {
  title: abcNoteMeta.shortTitle,
  description: abcNoteMeta.description,
  alternates: { canonical: abcNoteMeta.href },
  ...socialMetadata({
    title: abcNoteMeta.shortTitle,
    description: abcNoteMeta.description,
    path: abcNoteMeta.href,
    type: 'article',
    image: abcSocialImage,
  }),
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'ScholarlyArticle',
  headline: abcNoteMeta.title,
  description: abcNoteMeta.description,
  datePublished: '2026-11-24',
  dateModified: '2026-11-24',
  author: {
    '@type': 'Person',
    name: 'qwerty_137',
    url: 'https://x.com/qwerty_137',
  },
  about: ['abc conjecture', 'number theory', 'Wieferich primes', 'formal verification'],
  isPartOf: {
    '@type': 'WebSite',
    name: 'OpenProblems',
    url: 'https://openproblems.vercel.app',
  },
};

export default function AbcNotePage() {
  return (
    <main className="container" style={{ paddingTop: 44, maxWidth: 1000 }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <a className="link" href="/problems/abc-conjecture">
        <span aria-hidden="true">&lt;-</span> Back to the abc entry
      </a>

      <header style={{ marginTop: 28 }}>
        <div className="eyebrow">Research note · Problem of the week</div>
        <h1 className="display" style={{ fontSize: 'clamp(38px, 6vw, 62px)', margin: '18px 0 14px', maxWidth: 900 }}>
          {abcNoteMeta.title}
        </h1>
        <p className="lead" style={{ maxWidth: 800 }}>{abcNoteMeta.description}</p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', marginTop: 18 }}>
          <StatusBadge status="DISPUTED" short />
          <span className="tag">Number theory</span>
          <span className="tag">{abcNoteMeta.readingTime}</span>
          <span className="muted" style={{ fontSize: 12 }}>Updated {abcNoteMeta.updated}</span>
          <span className="muted" style={{ fontSize: 12 }}>
            By{' '}
            <a className="link" href="https://x.com/qwerty_137" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>
              qwerty_137 ↗
            </a>
          </span>
        </div>
      </header>

      <section className="callout" style={{ marginTop: 30 }}>
        <div className="eyebrow">Scope</div>
        <div className="lean-points">
          <div className="lean-point">
            <strong>The conjecture is open</strong>
            <p className="muted">No proof of abc is accepted. The IUT claim is published but disputed.</p>
          </div>
          <div className="lean-point">
            <strong>Theorems are labelled</strong>
            <p className="muted">Every result below is attributed to a source. None of them is a proof of abc.</p>
          </div>
          <div className="lean-point">
            <strong>Directions are not results</strong>
            <p className="muted">The two unit-family tasks are research targets. They are not presented as theorems.</p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">The statement</div>
            <h2 className="section-title">A sum, a product, and a radical</h2>
          </div>
        </div>
        <div className="detail-grid">
          <div className="card detail-section">
            <p className="statement">
              For coprime positive integers a + b = c, the abc conjecture predicts that c is bounded by the product of the distinct primes dividing abc, up to any fixed power greater than one.
            </p>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.85, margin: '18px 0 0' }}>
              Write rad(n) for the product of the distinct primes dividing n. The conjecture says that for every ε &gt; 0 there are only finitely many coprime triples with c &gt; rad(abc)^(1 + ε). Equivalently, the quality q(a, b, c) = log c / log rad(abc) exceeds 1 + ε only finitely often.
            </p>
            <p className="muted" style={{ fontSize: 14, lineHeight: 1.85, margin: '12px 0 0' }}>
              The tension is between addition and multiplication. The equation a + b = c is additive. The radical rad(abc) is multiplicative. The conjecture says that a large additive coincidence must leave a large multiplicative footprint.
            </p>
          </div>
          <div className="proof-box" style={{ alignSelf: 'start' }}>
            <div className="eyebrow">A concrete triple</div>
            <p><strong>1 + 2 = 3</strong></p>
            <p className="muted">
              rad(1 · 2 · 3) = 6, so c = 3 is well below the radical. Most small triples are unremarkable.
            </p>
            <p className="muted">
              A high-quality triple makes q large. The search for such triples is computational. It is not a proof.
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">The record</div>
            <h2 className="section-title">What is proved, and what it does not settle</h2>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>{abcResults.length} results</span>
        </div>
        <p className="muted" style={{ maxWidth: 760, fontSize: 13.5, lineHeight: 1.8, marginBottom: 18 }}>
          These are published theorems and preprints, labelled by kind. Each one is useful, and none of them is a proof of abc. The caveat under each entry says what the result does not do.
        </p>
        <div className="result-list">
          {abcResults.map((result) => (
            <article className="result-item" key={result.title}>
              <div className="result-year">
                {result.year}
                <span className="result-kind">{result.kind}</span>
              </div>
              <div>
                <h3>{result.title}</h3>
                <p>{result.detail}</p>
                <p className="result-caveat">{result.caveat}</p>
                <a className="link result-source" href={result.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {result.sourceLabel} ↗
                </a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section style={{ paddingTop: 20 }}>
        <div className="proof-box">
          <div className="eyebrow">The disputed claim</div>
          <p>
            Mochizuki&apos;s four IUT papers appeared in PRIMS in 2021. There is no field-wide acceptance of the proof. Scholze and Stix have published a critique of a key compatibility step, and the dispute remains unresolved.
          </p>
          <p className="muted">
            Publication is not the same as acceptance. The catalogue keeps abc at DISPUTED: the claim is tracked with sources, not counted as a theorem.
          </p>
          <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 10 }}>
            <a className="link" href="/problems/abc-conjecture">Read the abc entry -&gt;</a>
            <a
              className="link"
              href="https://www.math.uni-bonn.de/people/scholze/WhyABCisStillaConjecture.pdf"
              target="_blank"
              rel="noopener noreferrer"
            >
              Scholze and Stix, Why abc is still a conjecture ↗
            </a>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">The unit-family route</div>
            <h2 className="section-title">From abc to Lucas-Wieferich primes</h2>
          </div>
        </div>
        <p className="lead" style={{ maxWidth: 800 }}>
          In a unit family, the additive equation is studied through units and their associated Lucas sequences. A Wieferich congruence is a square-divisibility condition. The hope is that a uniform abc bound for unit families would control how often those congruences occur.
        </p>
        <div className="detail-grid" style={{ marginTop: 18 }}>
          <div className="card detail-section">
            <div className="eyebrow">The bridge</div>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.85, margin: '10px 0 0' }}>
              For a real quadratic field K = Q(√d), let ε_d be the fundamental unit. In one natural formulation, a prime ideal 𝔭 of K is a Lucas-Wieferich prime for the family when ε_d^(N𝔭 - 1) ≡ 1 mod 𝔭², the number-field analogue of a Wieferich congruence.
            </p>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.85, margin: '12px 0 0' }}>
              The abc conjecture over K would bound sums of units in terms of their radical. That is the sense in which abc and Lucas-Wieferich primes are connected. The connection is a route, not a proof.
            </p>
          </div>
          <div className="proof-box" style={{ alignSelf: 'start' }}>
            <div className="eyebrow">What is not being claimed</div>
            <p className="muted">
              This page does not claim that Corollary 18 is true, that W(n) is well defined, or that either direction has been proved. The labels are recorded because they are part of the research plan.
            </p>
            <p className="muted">
              If you have the exact statements, post them in the public thread. A precise definition is the first contribution.
            </p>
            <p style={{ margin: '10px 0 0' }}>
              <a className="link" href="#discussion">Join the note discussion -&gt;</a>
            </p>
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Open tasks</div>
            <h2 className="section-title">Two directions, recorded precisely</h2>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>Not theorems</span>
        </div>
        <div className="callout" style={{ marginBottom: 18 }}>
          <div className="eyebrow">Definitions first</div>
          <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.8, margin: '10px 0 0' }}>
            The directions below were proposed for this note. The exact statement of Corollary 18 and the definition of W(n) are not fixed in the sources collected for this note. Until they are defined, the tasks cannot be checked or formalised. They are recorded as open research tasks, not as results.
          </p>
        </div>
        <div style={{ display: 'grid', gap: 16 }}>
          {abcOpenTasks.map((task) => (
            <article className="card detail-section" key={task.id}>
              <div className="eyebrow">{task.label}</div>
              <h3 style={{ fontSize: 26, margin: '10px 0 8px' }}>{task.title}</h3>
              <blockquote className="task-quote">{task.direction}</blockquote>
              <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.85, margin: 0 }}>{task.body}</p>
              <div className="eyebrow" style={{ marginTop: 18 }}>What must be fixed first</div>
              <ul className="task-needs">
                {task.needs.map((need) => <li key={need}>{need}</li>)}
              </ul>
              <p className="result-caveat" style={{ marginTop: 16 }}>{task.caution}</p>
            </article>
          ))}
        </div>
        <div className="proof-box" style={{ marginTop: 16 }}>
          <div className="eyebrow">What would count as progress</div>
          <ul className="task-needs">
            {abcFurtherDirections.map((item) => (
              <li key={item.label}><strong>{item.label}.</strong> {item.detail}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Formal skeleton</div>
            <h2 className="section-title">What a machine can check today</h2>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>Lean 4.15.0</span>
        </div>
        <p className="muted" style={{ maxWidth: 800, fontSize: 13.5, lineHeight: 1.8, marginBottom: 18 }}>
          The code below compiles. It defines rad, states abc in an integer-exponent form, and checks small values. The definition ABC is a proposition. The file contains no proof of it.
        </p>
        <LeanSnippet lab={abcLeanLab} />
        <div className="lean-points" style={{ marginTop: 18 }}>
          <div className="lean-point">
            <strong>Checked</strong>
            <p className="muted">rad 12 = 6, rad 64 = 2, rad 97 = 97, and a concrete instance of the abc inequality.</p>
          </div>
          <div className="lean-point">
            <strong>Stated</strong>
            <p className="muted">ABC is a quantified proposition over all coprime triples. It is not proved.</p>
          </div>
          <div className="lean-point">
            <strong>Missing</strong>
            <p className="muted">The unit-family definitions, the exact Corollary 18 statement, and a definition of W(n).</p>
          </div>
        </div>
        <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.7, marginTop: 16 }}>
          The integer-exponent form is equivalent to the usual ε form: the exponent n / m plays the role of 1 + ε, and the constant absorbs the m-th root. The code states the shape of the conjecture, not a proof.
        </p>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Research log</div>
            <h2 className="section-title">What changed in this note</h2>
          </div>
        </div>
        <ul className="timeline">
          <li className="timeline-item">
            <span className="timeline-date">2026-11-24</span>
            <div>
              <span className="timeline-title">Note published</span>
              <span className="timeline-kind">note</span>
              <div className="timeline-detail">
                The note separates unconditional results, the disputed IUT claim and two proposed unit-family tasks.
              </div>
            </div>
          </li>
          <li className="timeline-item">
            <span className="timeline-date">2026-11-24</span>
            <div>
              <span className="timeline-title">Lean skeleton checked</span>
              <span className="timeline-kind">verification</span>
              <div className="timeline-detail">
                The rad definition, the ABC statement and the small examples compile with Lean 4.15.0. No proof of ABC is included.
              </div>
            </div>
          </li>
        </ul>
      </section>

      <section className="section" style={{ paddingBottom: 0 }}>
        <div className="section-head">
          <div>
            <div className="eyebrow">Sources</div>
            <h2 className="section-title">Read the primary material</h2>
          </div>
          <span className="muted" style={{ fontSize: 12 }}>{abcSources.length} links</span>
        </div>
        <div className="card detail-section">
          {abcSources.map((source) => (
            <div className="source-item" key={source.url}>
              <div style={{ minWidth: 0 }}>
                <div className="source-kind">{source.kind}</div>
                <a href={source.url} target="_blank" rel="noopener noreferrer">{source.label} ↗</a>
                <p className="muted" style={{ fontSize: 12, lineHeight: 1.65, margin: '4px 0 0' }}>{source.note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <div style={{ paddingTop: 16 }}>
        <PublicDiscussion term="Research note: abc Conjecture" />
      </div>
    </main>
  );
}
