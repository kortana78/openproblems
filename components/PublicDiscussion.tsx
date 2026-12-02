'use client';

import { useEffect, useRef } from 'react';
import { discussionsUrl, newDiscussionUrl } from '@/lib/community';

const repo = process.env.NEXT_PUBLIC_GISCUS_REPO;
const repoId = process.env.NEXT_PUBLIC_GISCUS_REPO_ID;
const category = process.env.NEXT_PUBLIC_GISCUS_CATEGORY;
const categoryId = process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID;
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://openproblems.vercel.app').replace(/\/$/, '');
const themeUrl = `${siteUrl}/giscus.css`;

const configured = Boolean(repo && repoId && category && categoryId);

export default function PublicDiscussion({ term }: { term: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!configured || !container || !repo || !repoId || !category || !categoryId) return;

    container.innerHTML = '';

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-repo', repo);
    script.setAttribute('data-repo-id', repoId);
    script.setAttribute('data-category', category);
    script.setAttribute('data-category-id', categoryId);
    script.setAttribute('data-mapping', 'specific');
    script.setAttribute('data-term', term);
    script.setAttribute('data-strict', '1');
    script.setAttribute('data-reactions-enabled', '1');
    script.setAttribute('data-emit-metadata', '0');
    script.setAttribute('data-input-position', 'top');
    script.setAttribute('data-theme', themeUrl);
    script.setAttribute('data-lang', 'en');

    container.appendChild(script);

    // Giscus normally resizes its own iframe, but the first resize message can
    // arrive before its listener is attached. Catch it here as a fallback.
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://giscus.app') return;
      const data = event.data;
      if (!data || typeof data !== 'object' || !data.giscus) return;
      const height = data.giscus.resizeHeight;
      if (typeof height !== 'number' || height <= 0) return;
      const iframe = container.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
      if (iframe) iframe.style.height = `${height}px`;
    };
    window.addEventListener('message', onMessage);

    return () => {
      window.removeEventListener('message', onMessage);
      container.innerHTML = '';
    };
  }, [term]);

  return (
    <section className="card detail-section" id="discussion" style={{ marginTop: 16 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: 12,
          flexWrap: 'wrap',
          marginBottom: 8,
        }}
      >
        <div className="eyebrow">Public discussion</div>
        <a
          className="link"
          href={discussionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{ fontSize: 12 }}
        >
          All public threads ↗
        </a>
      </div>

      <p className="muted" style={{ fontSize: 12.5, margin: '0 0 14px', lineHeight: 1.7 }}>
        Comments are public and need a GitHub account. A comment does not change the editorial
        status of this entry. For a claimed proof, link the manuscript, its date and the step you
        believe is new.
      </p>

      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 18 }}>
        <a
          className="btn btn-secondary btn-sm"
          href={newDiscussionUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          Start a public thread ↗
        </a>
        <a className="link" href="/community#claims" style={{ fontSize: 12 }}>
          How claims are handled -&gt;
        </a>
      </div>

      {configured ? (
        <div ref={containerRef} />
      ) : (
        <div className="proof-box" style={{ padding: 18 }}>
          <p className="muted" style={{ fontSize: 13, margin: 0, lineHeight: 1.7 }}>
            The public thread is hosted on GitHub. Open the community to read this conversation or
            start a new one.
          </p>
          <p style={{ margin: '10px 0 0', fontSize: 12 }}>
            <a className="link" href={discussionsUrl} target="_blank" rel="noopener noreferrer">
              Open the public threads ↗
            </a>
          </p>
        </div>
      )}

      {configured && (
        <p className="muted" style={{ fontSize: 11.5, margin: '12px 0 0' }}>
          If the thread does not load,{' '}
          <a className="link" href={discussionsUrl} target="_blank" rel="noopener noreferrer">
            open it on GitHub ↗
          </a>
        </p>
      )}
    </section>
  );
}
