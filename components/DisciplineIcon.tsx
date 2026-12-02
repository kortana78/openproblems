import { Atom, Brain, Cpu, Dna, FlaskConical, KeyRound, Puzzle, Sigma, Telescope, TrendingUp } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const icons: Record<string, LucideIcon> = {
  mathematics: Sigma,
  physics: Atom,
  'computer-science': Cpu,
  biology: Dna,
  chemistry: FlaskConical,
  philosophy: Brain,
  economics: TrendingUp,
  'other-sciences': Telescope,
  puzzles: Puzzle,
  cryptography: KeyRound,
};

export default function DisciplineIcon({ slug, size = 22 }: { slug: string; size?: number }) {
  const Icon = icons[slug] ?? Telescope;
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" />;
}
