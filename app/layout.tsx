import type { Metadata, Viewport } from 'next';
import './globals.css';
import Logo from '@/components/Logo';
import AccountLink from '@/components/AccountLink';
import { discussionsUrl } from '@/lib/community';
import { socialImage } from '@/lib/social';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://openproblems.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'OpenProblems: A catalogue of open questions',
    template: '%s · OpenProblems',
  },
  description: 'Explore unresolved problems across mathematics, physics, computer science, philosophy, biology and beyond. Source-backed, tracked and reviewed.',
  keywords: ['open problems', 'unsolved problems', 'conjectures', 'research', 'mathematics', 'physics', 'computer science', 'philosophy'],
  applicationName: 'OpenProblems',
  authors: [{ name: 'OpenProblems' }],
  openGraph: {
    type: 'website',
    siteName: 'OpenProblems',
    title: 'OpenProblems: A catalogue of open questions',
    description: 'Explore unresolved problems across disciplines. Source-backed and tracked over time.',
    url: siteUrl,
    images: [socialImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OpenProblems: A catalogue of open questions',
    description: 'Explore unresolved problems across disciplines.',
    images: [socialImage],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

const navLinks = [
  { label: 'Problems', href: '/problems' },
  { label: 'Research', href: '/research' },
  { label: 'Tasks', href: '/tasks' },
  { label: 'Agents', href: '/agents' },
  { label: 'Proof lab', href: '/formal' },
  { label: 'Docs', href: '/docs' },
  { label: 'Community', href: '/community' },
  { label: 'About', href: '/about' },
];

const moreLinks = [
  { label: 'Contributors', href: '/contributors' },
  { label: 'Activity', href: '/activity' },
  { label: 'Disciplines', href: '/disciplines' },
  { label: 'Updates', href: '/updates' },
  { label: 'abc note', href: '/notes/abc-conjecture' },
  { label: 'Followed', href: '/watchlist' },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="site-header">
          <div className="container">
            <a href="/" className="brand" aria-label="OpenProblems home">
              <Logo size={30} />
              <span>OpenProblems</span>
            </a>
            <nav className="site-nav" aria-label="Main navigation">
              {navLinks.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                </a>
              ))}
            </nav>
            <AccountLink />
            <details className="nav-menu">
              <summary>Menu</summary>
              <nav className="nav-menu-panel" aria-label="Mobile navigation">
                {[...navLinks, ...moreLinks].map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
                ))}
                <a href="/login">Account</a>
              </nav>
            </details>
          </div>
        </header>

        {children}

        <footer className="site-footer">
          <div className="container">
            <span>© 2026 OpenProblems. An independent research catalogue.</span>
            <div className="footer-links">
              <a href="/problems">Problems</a>
              <a href="/research">Research</a>
              <a href="/tasks">Tasks</a>
              <a href="/agents">Agents</a>
              <a href="/contributors">Contributors</a>
              <a href="/activity">Activity</a>
              <a href="/formal">Proof lab</a>
              <a href="/docs">Documentation</a>
              <a href="/notes/abc-conjecture">abc note</a>
              <a href="/about">Methodology</a>
              <a href="/community">Community</a>
              <a
                href={discussionsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Threads ↗
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
