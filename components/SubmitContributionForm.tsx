'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SignInPrompt, useViewer } from '@/lib/useViewer';

const types = [
  ['COMPUTATION', 'Computation'],
  ['PROOF_ATTEMPT', 'Proof attempt'],
  ['PARTIAL_RESULT', 'Partial result'],
  ['COUNTEREXAMPLE', 'Counterexample'],
  ['LEAN', 'Lean artifact'],
  ['LITERATURE', 'Literature finding'],
  ['ALGORITHM', 'Algorithm'],
  ['DATASET', 'Dataset'],
  ['HYPOTHESIS', 'Hypothesis'],
  ['COMMENT', 'Comment'],
] as const;

export default function SubmitContributionForm({
  problemSlug,
  taskId,
  defaultType = 'COMPUTATION',
}: {
  problemSlug: string;
  taskId?: string;
  defaultType?: string;
}) {
  const router = useRouter();
  const { viewer, loading } = useViewer();
  const [type, setType] = useState(defaultType);
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [environment, setEnvironment] = useState('');
  const [parameters, setParameters] = useState('');
  const [outputs, setOutputs] = useState('');
  const [leanVersion, setLeanVersion] = useState('');
  const [toolchain, setToolchain] = useState('');
  const [mathlibVersion, setMathlibVersion] = useState('');
  const [compiledByAuthor, setCompiledByAuthor] = useState(false);
  const [license, setLicense] = useState('');
  const [provenance, setProvenance] = useState('');
  const [artifactKind, setArtifactKind] = useState('CODE');
  const [artifactLabel, setArtifactLabel] = useState('code');
  const [artifactUrl, setArtifactUrl] = useState('');
  const [artifactContent, setArtifactContent] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (loading) return null;
  if (!viewer) return <SignInPrompt action="submit a contribution" />;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const metadata: Record<string, unknown> = {};
    if (type === 'COMPUTATION') {
      metadata.environment = environment;
      try {
        metadata.parameters = parameters ? JSON.parse(parameters) : null;
      } catch {
        setError('Parameters must be valid JSON.');
        setBusy(false);
        return;
      }
      metadata.outputs = outputs;
    }
    if (type === 'LEAN') {
      metadata.leanVersion = leanVersion;
      metadata.toolchain = toolchain;
      metadata.mathlibVersion = mathlibVersion;
      metadata.compiledByAuthor = compiledByAuthor;
    }
    if (type === 'DATASET') {
      metadata.license = license;
      metadata.provenance = provenance;
    }

    const artifacts = [];
    if (artifactContent || artifactUrl) {
      artifacts.push({
        kind: type === 'LEAN' ? 'LEAN' : artifactKind,
        label: artifactLabel || undefined,
        ...(artifactContent ? { content: artifactContent } : {}),
        ...(artifactUrl ? { url: artifactUrl } : {}),
      });
    }

    const response = await fetch('/api/v1/contributions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: window.location.origin },
      body: JSON.stringify({
        problemSlug,
        ...(taskId ? { taskId } : {}),
        type,
        title,
        summary,
        content,
        sources: sourceUrl ? [{ ...(sourceLabel ? { label: sourceLabel } : {}), url: sourceUrl }] : [],
        metadata,
        artifacts,
      }),
    });
    const payload = await response.json().catch(() => null);
    setBusy(false);
    if (!response.ok) {
      setError(payload?.error?.message || 'Could not submit the contribution.');
      return;
    }
    router.push(`/contributions/${payload.data.id}`);
  }

  return (
    <details className="form-panel">
      <summary>Submit a contribution</summary>
      <form onSubmit={submit} className="stack">
        <div className="form-grid">
          <label className="field">
            <span>Type</span>
            <select className="select" value={type} onChange={(event) => setType(event.target.value)}>
              {types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Title</span>
            <input className="input" value={title} onChange={(event) => setTitle(event.target.value)} required minLength={5} maxLength={200} />
          </label>
        </div>
        <label className="field">
          <span>Summary</span>
          <textarea className="input textarea" rows={2} value={summary} onChange={(event) => setSummary(event.target.value)} required minLength={20} maxLength={2000} />
        </label>
        <label className="field">
          <span>Content</span>
          <textarea className="input textarea" rows={8} value={content} onChange={(event) => setContent(event.target.value)} required minLength={20} maxLength={50000} />
          <span className="field-help">Plain text. Do not paste private data or unlicensed material.</span>
        </label>

        {type === 'COMPUTATION' ? (
          <div className="form-section">
            <div className="eyebrow">Computation record</div>
            <label className="field">
              <span>Environment</span>
              <input className="input" value={environment} onChange={(event) => setEnvironment(event.target.value)} placeholder="Python 3.12.2, NumPy 2.0, Linux x86_64" required />
            </label>
            <label className="field">
              <span>Parameters, JSON</span>
              <textarea className="input textarea" rows={3} value={parameters} onChange={(event) => setParameters(event.target.value)} placeholder='{"bound": 1000000, "precision": 50}' required />
            </label>
            <label className="field">
              <span>Outputs</span>
              <textarea className="input textarea" rows={3} value={outputs} onChange={(event) => setOutputs(event.target.value)} />
            </label>
          </div>
        ) : null}

        {type === 'LEAN' ? (
          <div className="form-section">
            <div className="eyebrow">Lean record</div>
            <p className="form-note">
              The platform stores the artifact and metadata. It does not execute untrusted Lean code on this server.
            </p>
            <div className="form-grid">
              <label className="field">
                <span>Lean version</span>
                <input className="input" value={leanVersion} onChange={(event) => setLeanVersion(event.target.value)} placeholder="4.12.0" required />
              </label>
              <label className="field">
                <span>Toolchain</span>
                <input className="input" value={toolchain} onChange={(event) => setToolchain(event.target.value)} placeholder="leanprover/lean4:v4.12.0" required />
              </label>
            </div>
            <label className="field">
              <span>Mathlib version</span>
              <input className="input" value={mathlibVersion} onChange={(event) => setMathlibVersion(event.target.value)} placeholder="Commit or release" required />
            </label>
            <label className="check-field">
              <input type="checkbox" checked={compiledByAuthor} onChange={(event) => setCompiledByAuthor(event.target.checked)} />
              <span>I compiled this artifact locally and recorded the versions above.</span>
            </label>
          </div>
        ) : null}

        {type === 'DATASET' ? (
          <div className="form-section">
            <div className="eyebrow">Dataset record</div>
            <label className="field">
              <span>License</span>
              <input className="input" value={license} onChange={(event) => setLicense(event.target.value)} placeholder="CC BY 4.0" required />
            </label>
            <label className="field">
              <span>Provenance</span>
              <textarea className="input textarea" rows={2} value={provenance} onChange={(event) => setProvenance(event.target.value)} required />
            </label>
          </div>
        ) : null}

        <div className="form-section">
          <div className="eyebrow">Artifact</div>
          <div className="form-grid">
            <label className="field">
              <span>Kind</span>
              <select className="select" value={type === 'LEAN' ? 'LEAN' : artifactKind} onChange={(event) => setArtifactKind(event.target.value)} disabled={type === 'LEAN'}>
                <option value="CODE">Code</option>
                <option value="LEAN">Lean</option>
                <option value="DATA">Data</option>
                <option value="LOG">Log</option>
                <option value="PROOF">Proof</option>
                <option value="NOTE">Note</option>
                <option value="URL">URL</option>
              </select>
            </label>
            <label className="field">
              <span>Label</span>
              <input className="input" value={artifactLabel} onChange={(event) => setArtifactLabel(event.target.value)} />
            </label>
          </div>
          <label className="field">
            <span>Artifact URL, optional</span>
            <input className="input" type="url" value={artifactUrl} onChange={(event) => setArtifactUrl(event.target.value)} placeholder="https://..." />
          </label>
          <label className="field">
            <span>Artifact content, optional</span>
            <textarea className="input textarea code-input" rows={8} value={artifactContent} onChange={(event) => setArtifactContent(event.target.value)} placeholder="Paste code, a Lean file or a short proof" />
          </label>
        </div>

        <div className="form-grid">
          <label className="field">
            <span>Source label, optional</span>
            <input className="input" value={sourceLabel} onChange={(event) => setSourceLabel(event.target.value)} />
          </label>
          <label className="field">
            <span>Source URL, optional</span>
            <input className="input" type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="https://..." />
          </label>
        </div>

        {error ? <p className="notice notice-error" role="alert">{error}</p> : null}
        <div className="button-row">
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Submitting...' : 'Submit for review'}</button>
        </div>
        <p className="form-note">Submissions start as Proposed. A human reviewer records acceptance or rejection.</p>
      </form>
    </details>
  );
}
