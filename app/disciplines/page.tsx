import type { Metadata } from 'next';
import { disciplines, problems } from '@/lib/problems';
import DisciplineIcon from '@/components/DisciplineIcon';
import { socialMetadata } from '@/lib/social';

const description =
  'Browse open problems by academic discipline, from mathematics and physics to philosophy and economics.';

export const metadata: Metadata = {
  title: 'Disciplines',
  description,
  alternates: { canonical: '/disciplines' },
  ...socialMetadata({ title: 'Disciplines', description, path: '/disciplines' }),
};

export default function DisciplinesPage() {
  return (
    <main className="container">
      <div className="page-head">
        <div className="eyebrow">Browse by field</div>
        <h1 className="display">Disciplines</h1>
        <p className="lead narrow">
          Open questions span every field of human inquiry. Choose a discipline to see its catalogued problems.
        </p>
      </div>
      <div className="grid-cards" style={{ marginTop: 26, paddingBottom: 20 }}>
        {disciplines.map((d) => {
          const count = problems.filter((p) => p.discipline === d.name).length;
          return (
            <a className="card card-hover discipline-card" href={`/disciplines/${d.slug}`} key={d.slug}>
              <span><DisciplineIcon slug={d.slug} /></span>
              <h3>{d.name}</h3>
              <p>{d.description}</p>
              <p style={{ marginTop: 'auto', paddingTop: 12, fontWeight: 700, fontSize: 11.5 }}>
                {count} {count === 1 ? 'problem' : 'problems'} -&gt;
              </p>
            </a>
          );
        })}
      </div>
    </main>
  );
}
