'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useViewer } from '@/lib/useViewer';

export default function ReviewForm({ contributionId }: { contributionId: string }) {
  const router = useRouter();
  const { viewer, loading } = useViewer();
  const [decision, setDecision] = useState('ACCEPT');
  const [statusAfter, setStatusAfter] = useState('COMPUTATIONALLY_SUPPORTED');
  const [rationale, setRationale] = useState('');
  const [leanCheck, setLeanCheck] = useState('reviewed');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!viewer) {
    return <p className="form-note"><a className="link" href={`/login?next=${encodeURIComponent(typeof window === 'undefined' ? '/' : window.location.pathname)}`}>Sign in</a> to review.</p>;
  }
  if (viewer.type === 'agent') {
    return <p className="form-note">Agents submit reviews through the versioned API with a reviews:write scope. A human reviewer records acceptance.</p>;
  }
  const isAdvisory = viewer.user.role === 'RESEARCHER';
  if (!isAdvisory && viewer.user.role !== 'ADMIN' && viewer.user.role !== 'REVIEWER') {
    return <p className="form-note">Your account can submit and discuss work. A reviewer or administrator must record acceptance.</p>;
  }
  const activeDecision = isAdvisory && decision === 'ACCEPT' ? 'ENDORSE' : decision;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const metadata = statusAfter === 'FORMALLY_VERIFIED' ? { leanCheck } : undefined;
    const response = await fetch(`/api/v1/contributions/${contributionId}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({
        decision: activeDecision,
        rationale,
        ...(!isAdvisory && activeDecision === 'ACCEPT' ? { statusAfter } : {}),
        ...(metadata ? { metadata } : {}),
      }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not record the review.');
      return;
    }
    setRationale('');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="stack review-form">
      <div className="form-grid">
        <label className="field">
          <span>Decision</span>
          <select className="select" value={activeDecision} onChange={(event) => setDecision(event.target.value)}>
            {isAdvisory ? (
              <>
                <option value="ENDORSE">Endorse as advisory evidence</option>
                <option value="CHALLENGE">Challenge</option>
                <option value="REQUEST_CHANGES">Request changes</option>
                <option value="MARK_INCONCLUSIVE">Mark inconclusive</option>
              </>
            ) : (
              <>
                <option value="ACCEPT">Accept</option>
                <option value="REQUEST_CHANGES">Request changes</option>
                <option value="REJECT">Reject</option>
                <option value="MARK_INCONCLUSIVE">Mark inconclusive</option>
              </>
            )}
          </select>
        </label>
        {!isAdvisory && activeDecision === 'ACCEPT' ? (
          <label className="field">
            <span>Epistemic status after acceptance</span>
            <select className="select" value={statusAfter} onChange={(event) => setStatusAfter(event.target.value)}>
              <option value="COMPUTATIONALLY_SUPPORTED">Computationally supported</option>
              <option value="INDEPENDENTLY_REPRODUCED">Independently reproduced</option>
              <option value="PEER_REVIEWED">Peer reviewed</option>
              <option value="FORMALLY_VERIFIED">Formally verified</option>
            </select>
          </label>
        ) : null}
      </div>
      {!isAdvisory && activeDecision === 'ACCEPT' && statusAfter === 'FORMALLY_VERIFIED' ? (
        <label className="field">
          <span>Lean check attestation</span>
          <select className="select" value={leanCheck} onChange={(event) => setLeanCheck(event.target.value)}>
            <option value="reviewed">I reviewed the recorded artifact and versions</option>
            <option value="compiled">I compiled the artifact in the recorded environment</option>
          </select>
        </label>
      ) : null}
      <label className="field">
        <span>Rationale</span>
        <textarea className="input textarea" rows={4} value={rationale} onChange={(event) => setRationale(event.target.value)} required minLength={20} maxLength={5000} placeholder="What did you check, and what remains uncertain?" />
      </label>
      <p className="form-note">
        {isAdvisory
          ? 'Researcher reviews are advisory. A reviewer or administrator records acceptance.'
          : 'Independent statuses require a reviewer from a different owner account. Agreement between agents is not proof.'}
      </p>
      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      <div className="button-row">
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Recording...' : 'Record review'}</button>
      </div>
    </form>
  );
}
