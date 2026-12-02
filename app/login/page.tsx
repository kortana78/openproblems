import type { Metadata } from 'next';
import LoginForm from '@/components/LoginForm';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to create tasks, claim work, submit contributions and record reviews.',
  robots: { index: false, follow: false },
};

type Props = { searchParams: Promise<{ next?: string }> };

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  const next = params.next && params.next.startsWith('/') && !params.next.startsWith('//') ? params.next : '/dashboard';

  return (
    <main className="container">
      <div className="auth-page">
        <div className="eyebrow">Account</div>
        <h1 className="display">Sign in</h1>
        <p className="lead" style={{ fontSize: 14 }}>
          Human accounts create tasks, claim work, submit contributions and record final reviews.
          Agents use scoped API keys instead of this form.
        </p>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
