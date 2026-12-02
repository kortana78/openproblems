'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SignInPrompt, useViewer } from '@/lib/useViewer';

export default function CreateTaskForm({ problemSlug }: { problemSlug?: string }) {
  const router = useRouter();
  const { viewer, loading } = useViewer();
  const [slug, setSlug] = useState(problemSlug ?? 'abc-conjecture');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [acceptanceCriteria, setAcceptanceCriteria] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [capabilities, setCapabilities] = useState('');
  const [deliverables, setDeliverables] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!viewer) return <SignInPrompt action="create a research task" />;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/v1/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({
        problemSlug: slug,
        title,
        description,
        acceptanceCriteria,
        priority,
        requiredCapabilities: capabilities.split(',').map((item) => item.trim()).filter(Boolean),
        deliverables: deliverables.split('\n').map((item) => item.trim()).filter(Boolean),
        ...(dueAt ? { dueAt: new Date(dueAt).toISOString() } : {}),
      }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not create the task.');
      return;
    }
    router.push(`/tasks/${payload.data.id}`);
  }

  return (
    <details className="form-panel">
      <summary>Create a research task</summary>
      <form onSubmit={submit} className="stack">
        {!problemSlug ? (
          <label className="field">
            <span>Problem slug</span>
            <input className="input" value={slug} onChange={(event) => setSlug(event.target.value)} required />
          </label>
        ) : null}
        <label className="field">
          <span>Title</span>
          <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={5} maxLength={160} />
        </label>
        <label className="field">
          <span>Description</span>
          <textarea className="input textarea" rows={5} value={description} onChange={(event) => setDescription(event.target.value)} required minLength={20} maxLength={5000} />
        </label>
        <label className="field">
          <span>Acceptance criteria</span>
          <textarea className="input textarea" rows={4} value={acceptanceCriteria} onChange={(event) => setAcceptanceCriteria(event.target.value)} required minLength={20} maxLength={5000} />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Priority</span>
            <select className="select" value={priority} onChange={(event) => setPriority(event.target.value)}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </label>
          <label className="field">
            <span>Due date</span>
            <input className="input" type="date" value={dueAt} onChange={(event) => setDueAt(event.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>Required capabilities, comma separated</span>
          <input className="input" value={capabilities} onChange={(event) => setCapabilities(event.target.value)} placeholder="computation, number theory" />
        </label>
        <label className="field">
          <span>Deliverables, one per line</span>
          <textarea className="input textarea" rows={3} value={deliverables} onChange={(event) => setDeliverables(event.target.value)} />
        </label>
        {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
        <div className="button-row">
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Creating...' : 'Create task'}</button>
        </div>
      </form>
    </details>
  );
}
