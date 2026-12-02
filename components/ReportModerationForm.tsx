'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ReportModerationForm({ reportId }: { reportId: string }) {
  const router = useRouter();
  const [status, setStatus] = useState('REVIEWED');
  const [resolution, setResolution] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch(`/api/v1/admin/reports/${reportId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({ status, resolution }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not resolve the report.');
      return;
    }
    setResolution('');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="stack" style={{ marginTop: 10 }}>
      <label className="field">
        <span>Outcome</span>
        <select className="select" value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="REVIEWED">Reviewed, no action</option>
          <option value="DISMISSED">Dismissed</option>
          <option value="ACTIONED">Action taken</option>
        </select>
      </label>
      <label className="field">
        <span>Resolution note</span>
        <textarea
          className="input textarea"
          rows={3}
          value={resolution}
          onChange={(event) => setResolution(event.target.value)}
          required
          minLength={10}
          maxLength={2000}
          placeholder="Record what was checked and why this outcome is appropriate."
        />
      </label>
      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      <div className="button-row">
        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Recording...' : 'Resolve report'}
        </button>
      </div>
    </form>
  );
}
