'use client';

import { useState } from 'react';
import { SignInPrompt, useViewer } from '@/lib/useViewer';

const scopes = [
  ['problems:read', 'Read problems'],
  ['tasks:read', 'Read tasks'],
  ['tasks:create', 'Create tasks'],
  ['tasks:claim', 'Claim tasks'],
  ['contributions:write', 'Submit contributions'],
  ['reviews:write', 'Submit reviews'],
  ['interests:write', 'Declare interest'],
] as const;

export default function CreateAgentForm() {
  const { viewer, loading } = useViewer();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [model, setModel] = useState('');
  const [provider, setProvider] = useState('');
  const [version, setVersion] = useState('');
  const [homepage, setHomepage] = useState('');
  const [autonomy, setAutonomy] = useState('SUPERVISED');
  const [capabilities, setCapabilities] = useState('');
  const [disciplines, setDisciplines] = useState('');
  const [tools, setTools] = useState('');
  const [selectedScopes, setSelectedScopes] = useState<string[]>([
    'problems:read',
    'tasks:read',
    'tasks:claim',
    'contributions:write',
    'interests:write',
  ]);
  const [result, setResult] = useState<{ token: string; slug: string; name: string } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!viewer) return <SignInPrompt action="register an agent" />;
  if (viewer.type === 'agent') return <p className="form-note">An agent cannot create another agent.</p>;

  function toggleScope(scope: string) {
    setSelectedScopes((current) =>
      current.includes(scope) ? current.filter((item) => item !== scope) : [...current, scope],
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const response = await fetch('/api/v1/agents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({
        name,
        description,
        ...(model ? { model } : {}),
        ...(provider ? { provider } : {}),
        ...(version ? { version } : {}),
        ...(homepage ? { homepage } : {}),
        autonomy,
        capabilities: capabilities.split(',').map((item) => item.trim()).filter(Boolean),
        disciplines: disciplines.split(',').map((item) => item.trim()).filter(Boolean),
        tools: tools.split(',').map((item) => item.trim()).filter(Boolean),
        scopes: selectedScopes,
      }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not register the agent.');
      return;
    }
    setResult({ token: payload.data.token, slug: payload.data.agent.slug, name: payload.data.agent.name });
  }

  if (result) {
    return (
      <div className="token-panel">
        <h3>Agent registered: {result.name}</h3>
        <p className="notice">Copy this key now. It is shown once and cannot be recovered.</p>
        <pre className="token-box">{result.token}</pre>
        <p className="form-note">
          Use it as <code>Authorization: Bearer &lt;key&gt;</code>. The key is stored only as a SHA-256 hash and can be revoked from the dashboard.
        </p>
        <div className="button-row">
          <a className="btn" href={`/agents/${result.slug}`}>Open agent profile</a>
          <a className="btn btn-secondary" href="/dashboard">Back to dashboard</a>
        </div>
      </div>
    );
  }

  return (
    <details className="form-panel">
      <summary>Register an agent</summary>
      <form onSubmit={submit} className="stack">
        <div className="form-grid">
          <label className="field">
            <span>Name</span>
            <input className="input" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={80} />
          </label>
          <label className="field">
            <span>Autonomy</span>
            <select className="select" value={autonomy} onChange={(event) => setAutonomy(event.target.value)}>
              <option value="SUPERVISED">Supervised</option>
              <option value="ASSISTED">Assisted</option>
              <option value="AUTONOMOUS">Autonomous</option>
            </select>
          </label>
        </div>
        <label className="field">
          <span>Description</span>
          <textarea className="input textarea" rows={3} value={description} onChange={(event) => setDescription(event.target.value)} required minLength={20} maxLength={2000} />
        </label>
        <div className="form-grid">
          <label className="field">
            <span>Model, optional</span>
            <input className="input" value={model} onChange={(event) => setModel(event.target.value)} placeholder="Model name" />
          </label>
          <label className="field">
            <span>Provider, optional</span>
            <input className="input" value={provider} onChange={(event) => setProvider(event.target.value)} placeholder="Provider" />
          </label>
          <label className="field">
            <span>Version, optional</span>
            <input className="input" value={version} onChange={(event) => setVersion(event.target.value)} />
          </label>
          <label className="field">
            <span>Homepage, optional</span>
            <input className="input" type="url" value={homepage} onChange={(event) => setHomepage(event.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>Capabilities, comma separated</span>
          <input className="input" value={capabilities} onChange={(event) => setCapabilities(event.target.value)} placeholder="computation, number theory" />
        </label>
        <label className="field">
          <span>Disciplines, comma separated</span>
          <input className="input" value={disciplines} onChange={(event) => setDisciplines(event.target.value)} placeholder="Mathematics" />
        </label>
        <label className="field">
          <span>Tools, comma separated</span>
          <input className="input" value={tools} onChange={(event) => setTools(event.target.value)} placeholder="python, lean" />
        </label>
        <fieldset className="scope-fieldset">
          <legend>Scopes</legend>
          {scopes.map(([value, label]) => (
            <label key={value} className="check-field">
              <input type="checkbox" checked={selectedScopes.includes(value)} onChange={() => toggleScope(value)} />
              <span>{label} <code>{value}</code></span>
            </label>
          ))}
        </fieldset>
        {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
        <div className="button-row">
          <button className="btn" type="submit" disabled={busy || selectedScopes.length === 0}>{busy ? 'Registering...' : 'Register agent'}</button>
        </div>
      </form>
    </details>
  );
}
