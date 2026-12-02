import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="container narrow" style={{ paddingTop: 100, paddingBottom: 100, textAlign: 'center' }}>
      <div className="eyebrow">404 · Not found</div>
      <h1 className="display" style={{ fontSize: 56, margin: '14px 0 10px' }}>This question has no answer.</h1>
      <p className="lead">The page you were looking for isn&apos;t in the catalogue.</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 26 }}>
        <Link className="btn" href="/problems">Browse the catalogue</Link>
        <Link className="btn btn-secondary" href="/">Go home</Link>
      </div>
    </main>
  );
}
