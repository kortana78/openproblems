export default function Pagination({
  basePath,
  page,
  totalPages,
  params = {},
}: {
  basePath: string;
  page: number;
  totalPages: number;
  params?: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  function href(nextPage: number) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) {
      if (value) search.set(key, value);
    }
    search.set('page', String(nextPage));
    return `${basePath}?${search.toString()}`;
  }

  return (
    <nav className="pagination" aria-label="Pagination">
      {page > 1 ? <a className="btn btn-secondary btn-sm" href={href(page - 1)}>Previous</a> : <span />}
      <span className="muted small">Page {page} of {totalPages}</span>
      {page < totalPages ? <a className="btn btn-secondary btn-sm" href={href(page + 1)}>Next</a> : <span />}
    </nav>
  );
}
