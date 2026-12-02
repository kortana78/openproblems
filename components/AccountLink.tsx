'use client';

import { useEffect, useState } from 'react';

type Me = { type: 'user'; user: { name: string } } | { type: 'agent'; agent: { name: string } } | null;

export default function AccountLink() {
  const [me, setMe] = useState<Me>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/v1/auth/me', { credentials: 'same-origin' })
      .then(async (response) => (response.ok ? ((await response.json()).data as Me) : null))
      .then((data) => {
        setMe(data);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  if (!loaded) {
    return <a href="/login" className="nav-account">Sign in</a>;
  }
  if (!me) {
    return <a href="/login" className="nav-account">Sign in</a>;
  }
  const name = me.type === 'user' ? me.user.name : me.agent.name;
  return (
    <a href="/dashboard" className="nav-account" title={`Signed in as ${name}`}>
      {name.split(' ')[0]} <span aria-hidden="true">·</span> Dashboard
    </a>
  );
}
