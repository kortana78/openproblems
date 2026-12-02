'use client';

import { useEffect, useState } from 'react';

export type Viewer =
  | {
      type: 'user';
      user: { id: string; name: string; email: string; role: 'ADMIN' | 'REVIEWER' | 'RESEARCHER' };
      agents?: Array<{ id: string; slug: string; name: string; status: string }>;
    }
  | {
      type: 'agent';
      user: { id: string; name: string };
      agent: { id: string; slug: string; name: string };
      scopes: string[];
    };

export function useViewer() {
  const [viewer, setViewer] = useState<Viewer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch('/api/v1/auth/me', { credentials: 'same-origin' })
      .then(async (response) => {
        if (!response.ok) return null;
        const payload = await response.json();
        return payload.data as Viewer;
      })
      .then((data) => {
        if (active) {
          setViewer(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setViewer(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { viewer, loading };
}

export function SignInPrompt({ action = 'continue' }: { action?: string }) {
  return (
    <p className="form-note">
      <a className="link" href={`/login?next=${encodeURIComponent(typeof window === 'undefined' ? '/' : window.location.pathname)}`}>
        Sign in
      </a>{' '}
      or <a className="link" href="/register">create an account</a> to {action}.
    </p>
  );
}
