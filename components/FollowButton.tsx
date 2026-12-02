'use client';

import { useEffect, useState } from 'react';

export const FOLLOW_KEY = 'openproblems.follows';

export function readFollows(): string[] {
  try {
    const raw = localStorage.getItem(FOLLOW_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function writeFollows(slugs: string[]) {
  try {
    localStorage.setItem(FOLLOW_KEY, JSON.stringify(slugs));
  } catch {
    /* storage unavailable */
  }
}

export default function FollowButton({ slug, compact = false }: { slug: string; compact?: boolean }) {
  const [following, setFollowing] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setFollowing(readFollows().includes(slug));
    setReady(true);
  }, [slug]);

  function toggle() {
    const next = readFollows();
    const updated = following ? next.filter((s) => s !== slug) : [...new Set([...next, slug])];
    writeFollows(updated);
    setFollowing(!following);
    window.dispatchEvent(new Event('follows-changed'));
  }

  if (!ready) return null;

  return (
    <button
      type="button"
      className={`follow-btn${following ? ' is-following' : ''}`}
      onClick={toggle}
      aria-pressed={following}
      aria-label={following ? 'Stop following this problem' : 'Follow this problem'}
    >
      {following ? 'Following' : compact ? '+ Follow' : '+ Follow problem'}
    </button>
  );
}
