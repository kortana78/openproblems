'use client';

import { useState } from 'react';

export default function CopyLinkButton() {
  const [done, setDone] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      setDone(false);
    }
  }

  return (
    <button type="button" className="follow-btn" onClick={copy} aria-label="Copy link to this problem">
      {done ? 'Copied' : 'Copy link'}
    </button>
  );
}
