'use client';

import { useEffect, useState, type FormEvent } from 'react';

type Comment = { id: string; author: string; text: string; date: string };
type Claim = { id: string; url: string; note: string; date: string };
type Notes = { comments: Comment[]; claims: Claim[] };

const empty: Notes = { comments: [], claims: [] };

function load(slug: string): Notes {
  try {
    const raw = localStorage.getItem(`openproblems.notes.${slug}`);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    return {
      comments: Array.isArray(parsed.comments) ? parsed.comments : [],
      claims: Array.isArray(parsed.claims) ? parsed.claims : [],
    };
  } catch {
    return empty;
  }
}

export default function CommunityNotes({ slug }: { slug: string }) {
  const [notes, setNotes] = useState<Notes>(empty);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [claimNote, setClaimNote] = useState('');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setNotes(load(slug));
    setReady(true);
  }, [slug]);

  function save(next: Notes) {
    setNotes(next);
    try {
      localStorage.setItem(`openproblems.notes.${slug}`, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  }

  function addComment(e: FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    const item: Comment = {
      id: String(Date.now()),
      author: author.trim() || 'Anonymous',
      text: text.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    save({ ...notes, comments: [item, ...notes.comments] });
    setText('');
  }

  function addClaim(e: FormEvent) {
    e.preventDefault();
    if (!url.trim()) return;
    const item: Claim = {
      id: String(Date.now()),
      url: url.trim(),
      note: claimNote.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    save({ ...notes, claims: [item, ...notes.claims] });
    setUrl('');
    setClaimNote('');
  }

  if (!ready) return null;

  return (
    <details className="card detail-section" style={{ marginTop: 16 }}>
      <summary className="eyebrow" style={{ cursor: 'pointer' }}>
        Private notebook (this device)
      </summary>
      <p className="muted" style={{ fontSize: 12.5, margin: '12px 0 20px', lineHeight: 1.7 }}>
        These entries stay in this browser. They are not published and are not reviewed by editors.
        Use the public discussion above for anything you want other readers to see.
      </p>

      <div className="notes-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Private notes ({notes.comments.length})</div>
          <form onSubmit={addComment} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input className="input" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Your name (optional)" aria-label="Your name" />
            <textarea className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a private note..." aria-label="Private note" rows={3} />
            <button className="btn btn-sm" type="submit">Save private note</button>
          </form>
          {notes.comments.map((c) => (
            <div key={c.id} style={{ borderTop: '1px solid var(--soft-line)', padding: '10px 0', marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{c.author} <span className="faint" style={{ fontWeight: 400 }}>{c.date}</span></div>
              <p style={{ fontSize: 13, margin: '4px 0 0', whiteSpace: 'pre-wrap' }}>{c.text}</p>
            </div>
          ))}
        </div>

        <div>
          <div className="eyebrow" style={{ marginBottom: 10 }}>Private claim log ({notes.claims.length})</div>
          <form onSubmit={addClaim} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input className="input" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Link to preprint or note" aria-label="Proof link" type="url" />
            <textarea className="input" value={claimNote} onChange={(e) => setClaimNote(e.target.value)} placeholder="Why do you think it works?" aria-label="Claim note" rows={3} />
            <button className="btn btn-secondary btn-sm" type="submit">Save private claim</button>
          </form>
          {notes.claims.map((c) => (
            <div key={c.id} style={{ borderTop: '1px solid var(--soft-line)', padding: '10px 0', marginTop: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700 }}>Private, unverified claim <span className="faint" style={{ fontWeight: 400 }}>{c.date}</span></div>
              <a className="link" href={c.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 12 }}>{c.url} ↗</a>
              {c.note && <p style={{ fontSize: 13, margin: '4px 0 0' }}>{c.note}</p>}
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}
