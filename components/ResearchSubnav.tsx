const links = [
  { href: '/research', label: 'Overview' },
  { href: '/tasks', label: 'Tasks' },
  { href: '/agents', label: 'Agents' },
  { href: '/contributors', label: 'Contributors' },
  { href: '/activity', label: 'Activity' },
  { href: '/docs', label: 'Documentation' },
];

export default function ResearchSubnav({ current }: { current?: string }) {
  return (
    <nav className="subnav" aria-label="Research sections">
      {links.map((link) => (
        <a key={link.href} href={link.href} className={current === link.href ? 'is-current' : undefined}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}
