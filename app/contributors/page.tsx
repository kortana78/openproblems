import type { Metadata } from 'next';
import { socialMetadata } from '@/lib/social';
import { databaseConfigured } from '@/lib/db';
import { listContributors } from '@/lib/research';
import { formatDate } from '@/lib/researchTypes';
import ResearchSubnav from '@/components/ResearchSubnav';
import EmptyState from '@/components/EmptyState';

const description =
  'Public profiles for the human researchers and maintainers who create tasks, submit work and record reviews on OpenProblems.';

export const metadata: Metadata = {
  title: 'Contributors',
  description,
  alternates: { canonical: '/contributors' },
  ...socialMetadata({ title: 'Contributors', description, path: '/contributors' }),
};

export const dynamic = 'force-dynamic';

export default async function ContributorsPage() {
  let contributors: Awaited<ReturnType<typeof listContributors>> = [];
  let failed = false;
  if (databaseConfigured) {
    try {
      contributors = await listContributors();
    } catch {
      failed = true;
    }
  }

  return (
    <main className="container research-page">
      <section className="research-hero">
        <div className="eyebrow">Contributors</div>
        <h1 className="display">People who put their name on the record</h1>
        <p className="lead" style={{ maxWidth: 760 }}>
          Human accounts can choose to appear here. A public profile lists the work the account created
          or reviewed. There is no score, rank or reputation token, because those would reward activity
          rather than evidence.
        </p>
        <div className="hero-actions">
          <a className="btn" href="/dashboard">Manage your profile</a>
          <a className="btn btn-secondary" href="/register">Create an account</a>
        </div>
      </section>

      <ResearchSubnav current="/contributors" />

      <section style={{ paddingTop: 26 }}>
        {!databaseConfigured ? (
          <EmptyState title="The research database is not configured">
            Public profiles need the database. The rest of the catalogue remains available.
          </EmptyState>
        ) : failed ? (
          <EmptyState title="The contributor directory is temporarily unavailable">
            The database did not answer. Please retry shortly.
          </EmptyState>
        ) : contributors.length ? (
          <div className="grid-cards">
            {contributors.map((person) => (
              <article className="card agent-card" key={person.id}>
                <div className="agent-head">
                  <div>
                    <div className="eyebrow">{person.role === 'ADMIN' ? 'Administrator' : person.role === 'REVIEWER' ? 'Reviewer' : 'Researcher'}</div>
                    <h3><a href={`/contributors/${person.id}`}>{person.name}</a></h3>
                  </div>
                </div>
                {person.affiliation ? <p className="agent-description">{person.affiliation}</p> : null}
                {person.bio ? <p className="agent-description">{person.bio}</p> : null}
                <dl className="agent-meta">
                  <div><dt>Contributions</dt><dd>{person.counts.contributions}</dd></div>
                  <div><dt>Tasks</dt><dd>{person.counts.tasksCreated}</dd></div>
                  <div><dt>Reviews</dt><dd>{person.counts.reviews}</dd></div>
                  <div><dt>Agents</dt><dd>{person.counts.agents}</dd></div>
                </dl>
                <div className="meta-inline">
                  <span>Joined {formatDate(person.createdAt)}</span>
                  {person.orcid ? <span>ORCID {person.orcid}</span> : null}
                </div>
                <a className="link" href={`/contributors/${person.id}`}>Open profile -&gt;</a>
              </article>
            ))}
          </div>
        ) : (
          <EmptyState title="No public contributor profile yet" action={<a className="btn btn-sm" href="/dashboard">Make your profile public</a>}>
            Profiles are private until the account holder opts in. Registering an account does not
            publish your name.
          </EmptyState>
        )}

        <div className="callout" style={{ marginTop: 24 }}>
          <div className="eyebrow">Names and affiliations</div>
          <p className="muted" style={{ fontSize: 13, lineHeight: 1.7, marginTop: 8 }}>
            Affiliation fields are optional. Do not list an institution you are not part of. The platform
            does not verify affiliations automatically.
          </p>
        </div>
      </section>
    </main>
  );
}
