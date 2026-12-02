import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { disciplines, getDiscipline, problemsForDiscipline, statusMeta, type Status } from '@/lib/problems';
import DisciplineIcon from '@/components/DisciplineIcon';
import ProblemCard from '@/components/ProblemCard';
import { socialMetadata } from '@/lib/social';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return disciplines.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = getDiscipline(slug);
  if (!d) return { title: 'Discipline not found' };
  return {
    title: d.name,
    description: d.description,
    alternates: { canonical: `/disciplines/${d.slug}` },
    ...socialMetadata({
      title: d.name,
      description: d.description,
      path: `/disciplines/${d.slug}`,
    }),
  };
}

export default async function DisciplinePage({ params }: Props) {
  const { slug } = await params;
  const d = getDiscipline(slug);
  if (!d) notFound();
  const list = problemsForDiscipline(d.name);
  const openCount = list.filter((p) => p.status === 'OPEN').length;
  const solvedCount = list.filter((p) => p.status === 'SOLVED').length;

  return (
    <main className="container">
      <div className="page-head">
        <a className="link" href="/disciplines"><span aria-hidden="true">&lt;-</span> All disciplines</a>
        <div style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 14 }}>
          <span className="card" style={{ width: 52, height: 52, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <DisciplineIcon slug={d.slug} size={26} />
          </span>
          <div>
            <div className="eyebrow">Discipline</div>
            <h1 className="display" style={{ fontSize: 'clamp(36px, 5vw, 52px)', margin: 0 }}>{d.name}</h1>
          </div>
        </div>
        <p className="lead narrow" style={{ marginTop: 16 }}>{d.description}</p>
        <p className="muted" style={{ fontSize: 12.5, marginTop: 12 }}>
          {list.length} {list.length === 1 ? 'entry' : 'entries'} · {openCount} open · {solvedCount} solved
        </p>
      </div>

      {list.length > 0 ? (
        <div className="grid-cards" style={{ marginTop: 30, paddingBottom: 20 }}>
          {list.map((p) => <ProblemCard problem={p} key={p.slug} />)}
        </div>
      ) : (
        <div className="card empty" style={{ marginTop: 30 }}>
          <h3>No problems catalogued yet</h3>
          <p className="muted">This discipline is ready for curated additions.</p>
        </div>
      )}

      <section style={{ paddingTop: 20, paddingBottom: 10 }}>
        <div className="callout">
          <div className="eyebrow">Understanding statuses</div>
          <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
            {(Object.keys(statusMeta) as Status[])
              .filter((s) => s !== 'PENDING_REVIEW')
              .map((s) => <span key={s} style={{ marginRight: 18, whiteSpace: 'nowrap' }}><StatusInline status={s} /> </span>)}
          </p>
        </div>
      </section>
    </main>
  );
}

function StatusInline({ status }: { status: Status }) {
  const meta = statusMeta[status];
  return <span style={{ fontSize: 12 }}><strong>{meta.label}</strong> - <span className="muted">{meta.description}</span></span>;
}
