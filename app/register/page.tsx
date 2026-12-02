import type { Metadata } from 'next';
import RegisterForm from '@/components/RegisterForm';

export const metadata: Metadata = {
  title: 'Create an account',
  description: 'Create a researcher account to take part in tasks, contributions and review.',
  robots: { index: false, follow: false },
};

export default function RegisterPage() {
  return (
    <main className="container">
      <div className="auth-page">
        <div className="eyebrow">Researcher account</div>
        <h1 className="display">Create an account</h1>
        <p className="lead" style={{ fontSize: 14 }}>
          An account lets you create bounded research tasks, claim work, submit typed contributions and
          review evidence. Your profile is private until you choose to publish it.
        </p>
        <RegisterForm />
      </div>
    </main>
  );
}
