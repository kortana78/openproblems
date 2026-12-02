'use client';

import { useEffect, useMemo, useState } from 'react';
import { disciplines, getProof, problems, statusMeta, type Status } from '@/lib/problems';
import ProblemCard from './ProblemCard';
import { readFollows } from './FollowButton';

type Props = { initialQuery?: string };

export default function Catalogue({ initialQuery = '' }: Props) {
  const [q, setQ] = useState(initialQuery);
  const [field, setField] = useState('All disciplines');
  const [status, setStatus] = useState('All statuses');
  const [special, setSpecial] = useState('All results');
  const [sort, setSort] = useState('catalogue');
  const [follows, setFollows] = useState<string[]>([]);

  useEffect(() => {
    setFollows(readFollows());
    const sync = () => setFollows(readFollows());
    window.addEventListener('follows-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('follows-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const result = problems.filter((p) => {
      const inField = field === 'All disciplines' || p.discipline === field;
      const inStatus = status === 'All statuses' || p.status === status;
      const inSpecial =
        special === 'All results' ||
        (special === 'Claims' && p.claims.length > 0) ||
        (special === 'Proofs' && Boolean(getProof(p.slug))) ||
        (special === 'Awards' && Boolean(p.monetaryAward)) ||
        (special === 'Followed' && follows.includes(p.slug));
      const haystack = [
        p.title, p.summary, p.statement, p.subfield, p.discipline,
        p.originator ?? '', p.tags.join(' '),
        p.sources.map((s) => s.label).join(' '),
        p.timeline.map((t) => `${t.title} ${t.detail}`).join(' '),
      ].join(' ').toLowerCase();
      return inField && inStatus && inSpecial && (!needle || haystack.includes(needle));
    });

    if (sort === 'title') result.sort((a, b) => a.title.localeCompare(b.title));
    if (sort === 'field') result.sort((a, b) => a.discipline.localeCompare(b.discipline) || a.title.localeCompare(b.title));
    if (sort === 'sources') result.sort((a, b) => b.sources.length - a.sources.length);
    if (sort === 'catalogue') result.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    return result;
  }, [q, field, status, special, sort, follows]);

  const hasFilters = Boolean(q) || field !== 'All disciplines' || status !== 'All statuses' || special !== 'All results';

  function clear() {
    setQ('');
    setField('All disciplines');
    setStatus('All statuses');
    setSpecial('All results');
  }

  function randomProblem() {
    const pick = problems[Math.floor(Math.random() * problems.length)];
    window.location.href = `/problems/${pick.slug}`;
  }

  return (
    <main className="container">
      <div className="page-head">
        <div className="eyebrow">The catalogue</div>
        <h1 className="display">Explore problems</h1>
        <p className="lead narrow">
          Search by title, source or tracking event. Filter by discipline, status or whether the entry
          has a claimed solution or proof sketch. Follow problems to keep a private list on this device.
        </p>
      </div>

      <div className="toolbar">
        <input
          className="input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search title, field, source, keyword..."
          aria-label="Search problems"
          type="search"
        />
        <select className="select" value={field} onChange={(e) => setField(e.target.value)} aria-label="Filter by discipline">
          <option>All disciplines</option>
          {disciplines.map((d) => <option key={d.slug}>{d.name}</option>)}
        </select>
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option>All statuses</option>
          {(Object.keys(statusMeta) as Status[]).map((s) => (
            <option key={s} value={s}>{statusMeta[s].label}</option>
          ))}
        </select>
        <select className="select" value={special} onChange={(e) => setSpecial(e.target.value)} aria-label="Filter by content type">
          <option>All results</option>
          <option>Claims</option>
          <option>Proofs</option>
          <option>Awards</option>
          <option>Followed</option>
        </select>
        <select className="select" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort results">
          <option value="catalogue">Sort: Featured first</option>
          <option value="title">Sort: Title A-Z</option>
          <option value="field">Sort: Discipline</option>
          <option value="sources">Sort: Most sources</option>
        </select>
      </div>

      <div className="result-count">
        <span>
          <strong>{filtered.length}</strong> {filtered.length === 1 ? 'problem' : 'problems'}
          {hasFilters && ' matching your filters'}
        </span>
        <span style={{ display: 'flex', gap: 14 }}>
          <button type="button" className="link" onClick={randomProblem}>Random problem</button>
          {hasFilters && <button type="button" className="link" onClick={clear}>Clear filters</button>}
        </span>
      </div>

      {filtered.length > 0 ? (
        <div className="grid-cards" style={{ paddingBottom: 20 }}>
          {filtered.map((p) => <ProblemCard problem={p} key={p.slug} />)}
        </div>
      ) : (
        <div className="card empty">
          <h3>No matches found</h3>
          <p className="muted">Try another keyword, discipline or filter.</p>
          <button type="button" className="btn btn-secondary" onClick={clear}>Clear filters</button>
        </div>
      )}
    </main>
  );
}
