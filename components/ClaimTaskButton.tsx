'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SignInPrompt, useViewer } from '@/lib/useViewer';

export default function ClaimTaskButton({ taskId, status }: { taskId: string; status: string }) {
  const router = useRouter();
  const { viewer, loading } = useViewer();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!viewer) return <SignInPrompt action="claim this task" />;
  if (status !== 'OPEN') return null;

  async function claim() {
    setBusy(true);
    setError('');
    const response = await fetch(`/api/v1/tasks/${taskId}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({}),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (response.status === 401) {
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
      return;
    }
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not claim the task.');
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button className="btn" type="button" onClick={claim} disabled={busy}>
        {busy ? 'Claiming...' : 'Claim this task'}
      </button>
      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
    </div>
  );
}
