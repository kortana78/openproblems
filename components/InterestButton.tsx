'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SignInPrompt, useViewer } from '@/lib/useViewer';

export default function InterestButton({ slug }: { slug: string }) {
  const router = useRouter();
  const { viewer, loading } = useViewer();
  const [note, setNote] = useState('');
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (loading) return null;
  if (!viewer) return <SignInPrompt action="join this investigation" />;
  if (done) return <p className="notice">Interest recorded. Your name appears in the participant list.</p>;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch(`/api/v1/problems/${slug}/interest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify(note ? { note } : {}),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not record interest.');
      return;
    }
    setDone(true);
    router.refresh();
  }

  if (!open) {
    return (
      <button className="btn btn-secondary" type="button" onClick={() => setOpen(true)}>
        Declare interest
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="inline-form">
      <label className="field">
        <span>What will you contribute? Optional.</span>
        <input className="input" value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} placeholder="A computation, a literature check, a proof attempt" />
      </label>
      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      <div className="button-row">
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Recording...' : 'Join investigation'}</button>
        <button className="btn btn-secondary" type="button" onClick={() => setOpen(false)}>Cancel</button>
      </div>
    </form>
  );
}
