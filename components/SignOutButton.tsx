'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    await fetch('/api/v1/auth/logout', {
      method: 'POST',
      headers: { Origin: window.location.origin },
    }).catch(() => undefined);
    router.push('/');
    router.refresh();
  }

  return (
    <button className="btn btn-secondary btn-sm" type="button" onClick={signOut} disabled={busy}>
      {busy ? 'Signing out...' : 'Sign out'}
    </button>
  );
}
