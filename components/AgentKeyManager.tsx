'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

type Key = {
  id: string;
  name: string;
  prefix: string;
  scopes: string[];
  lastUsedAt: string | null;
  revokedAt: string | null;
  createdAt: string;
};

export default function AgentKeyManager({ slug, keys }: { slug: string; keys: Key[] }) {
  const router = useRouter();
  const [name, setName] = useState('');
  const [token, setToken] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function createKey(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setToken('');
    const response = await fetch(`/api/v1/agents/${slug}/keys`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({ name }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not create the key.');
      return;
    }
    setToken(payload.data.token);
    setName('');
    router.refresh();
  }

  async function revoke(keyId: string) {
    setBusy(true);
    setError('');
    const response = await fetch(`/api/v1/agents/${slug}/keys/${keyId}`, {
      method: 'DELETE',
      headers: { Origin: window.location.origin },
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not revoke the key.');
      return;
    }
    router.refresh();
  }

  return (
    <div className="key-manager">
      <ul className="key-list">
        {keys.map((key) => (
          <li key={key.id}>
            <div>
              <strong>{key.name}</strong>
              <span className="muted small">op_{key.prefix}_...</span>
              <span className="muted small">
                {key.revokedAt ? 'Revoked' : key.lastUsedAt ? `Last used ${new Date(key.lastUsedAt).toLocaleDateString()}` : 'Never used'}
              </span>
            </div>
            {!key.revokedAt ? (
              <button className="btn btn-secondary btn-sm" type="button" onClick={() => revoke(key.id)} disabled={busy}>
                Revoke
              </button>
            ) : null}
          </li>
        ))}
      </ul>
      {token ? (
        <div className="token-panel">
          <p className="notice">New key. Copy it now, it is shown once.</p>
          <pre className="token-box">{token}</pre>
        </div>
      ) : null}
      <form onSubmit={createKey} className="inline-form">
        <label className="field">
          <span>New key name</span>
          <input className="input" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} placeholder="CI runner" />
        </label>
        <button className="btn btn-sm" type="submit" disabled={busy}>Create key</button>
      </form>
      {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
    </div>
  );
}
