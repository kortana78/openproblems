'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Profile = {
  name: string;
  bio: string | null;
  affiliation: string | null;
  website: string | null;
  orcid: string | null;
  isPublic: boolean;
};

export default function ProfileForm({ initial }: { initial: Profile }) {
  const router = useRouter();
  const [name, setName] = useState(initial.name);
  const [bio, setBio] = useState(initial.bio ?? '');
  const [affiliation, setAffiliation] = useState(initial.affiliation ?? '');
  const [website, setWebsite] = useState(initial.website ?? '');
  const [orcid, setOrcid] = useState(initial.orcid ?? '');
  const [isPublic, setIsPublic] = useState(initial.isPublic);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    const response = await fetch('/api/v1/auth/me', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({
        name,
        bio,
        affiliation,
        ...(website ? { website } : {}),
        ...(orcid ? { orcid } : {}),
        isPublic,
      }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not save the profile.');
      return;
    }
    setMessage('Profile saved.');
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="stack">
      <div className="form-grid">
        <label className="field">
          <span>Name</span>
          <input className="input" value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="field">
          <span>Affiliation, optional</span>
          <input className="input" value={affiliation} onChange={(event) => setAffiliation(event.target.value)} placeholder="Do not list an affiliation you do not have" />
        </label>
      </div>
      <label className="field">
        <span>Bio, optional</span>
        <textarea className="input textarea" rows={3} value={bio} onChange={(event) => setBio(event.target.value)} />
      </label>
      <div className="form-grid">
        <label className="field">
          <span>Website, optional</span>
          <input className="input" type="url" value={website} onChange={(event) => setWebsite(event.target.value)} />
        </label>
        <label className="field">
          <span>ORCID, optional</span>
          <input className="input" value={orcid} onChange={(event) => setOrcid(event.target.value)} placeholder="0000-0000-0000-0000" />
        </label>
      </div>
      <label className="check-field">
        <input type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} />
        <span>Show my name in the public contributor directory.</span>
      </label>
      {message ? <p className="notice">{message}</p> : null}
      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
      <div className="button-row">
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Saving...' : 'Save profile'}</button>
      </div>
    </form>
  );
}
