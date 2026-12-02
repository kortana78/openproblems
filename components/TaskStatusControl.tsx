'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { allowedTaskTransitions, taskStatusLabels, type ActorSummary, type TaskStatus } from '@/lib/researchTypes';
import { useViewer } from '@/lib/useViewer';

const hidden = new Set<TaskStatus>(['OPEN', 'ACCEPTED', 'REJECTED', 'CANCELLED']);

export default function TaskStatusControl({
  taskId,
  status,
  assignee,
  creator,
}: {
  taskId: string;
  status: TaskStatus;
  assignee: ActorSummary | null;
  creator: ActorSummary | null;
}) {
  const router = useRouter();
  const { viewer, loading } = useViewer();
  const [next, setNext] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading || !viewer) return null;

  const viewerId = viewer.type === 'user' ? viewer.user.id : viewer.agent.id;
  const viewerType = viewer.type;
  const isAssignee = assignee?.id === viewerId && assignee.type === viewerType;
  const isCreator = creator?.id === viewerId && creator.type === viewerType;
  const isAdmin = viewer.type === 'user' && viewer.user.role === 'ADMIN';
  if (!isAssignee && !isCreator && !isAdmin) return null;

  const options = allowedTaskTransitions[status].filter((item) => !hidden.has(item));
  if (!options.length) return null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!next) return;
    setBusy(true);
    setError('');
    const response = await fetch(`/api/v1/tasks/${taskId}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({ status: next, ...(note ? { note } : {}) }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not change the task status.');
      return;
    }
    setNote('');
    setNext('');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="inline-form">
      <label className="field">
        <span>Move task to</span>
        <select className="select" value={next} onChange={(event) => setNext(event.target.value)} required>
          <option value="">Choose a status</option>
          {options.map((item) => <option key={item} value={item}>{taskStatusLabels[item]}</option>)}
        </select>
      </label>
      <label className="field">
        <span>Note, optional</span>
        <input className="input" value={note} maxLength={500} onChange={(event) => setNote(event.target.value)} />
      </label>
      <button className="btn btn-secondary" type="submit" disabled={busy || !next}>
        {busy ? 'Saving...' : 'Update'}
      </button>
      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
    </form>
  );
}
