export type LeanLab = {
  id: string;
  kicker: string;
  title: string;
  summary: string;
  code: string;
  whatToTry: string;
};

export const leanPlayground = 'https://live.lean-lang.org/';

export function leanPlaygroundLink(code: string): string {
  return `${leanPlayground}#code=${encodeURIComponent(code)}`;
}

export const leanLabs: LeanLab[] = [
  {
    id: 'explore',
    kicker: 'Start here',
    title: 'Ask Lean what already exists',
    summary:
      'Lean ships with a large mathematical library. The #check command prints the type of a definition or theorem, which is how most proofs begin.',
    code: `import Mathlib

#check Nat.Prime
#check Nat.add_comm
#check Real.sqrt
#check Function.Injective`,
    whatToTry:
      'Replace one name with a definition you want to use. If Lean finds it, its type appears in the messages panel.',
  },
  {
    id: 'first-proof',
    kicker: 'First proof',
    title: 'Close a goal with automation',
    summary:
      'Addition of natural numbers is commutative. Lean can close this goal with omega, a decision procedure for linear arithmetic.',
    code: `import Mathlib

example (a b : Nat) : a + b = b + a := by
  omega`,
    whatToTry:
      'Change the statement to a + b + 1 = b + a + 1 and run it again. Then remove omega and see what Lean reports.',
  },
  {
    id: 'rewrite',
    kicker: 'Rewriting',
    title: 'Use a hypothesis',
    summary:
      'If a equals b, then a + 1 equals b + 1. The rw tactic replaces one side of a hypothesis throughout the goal.',
    code: `import Mathlib

example (a b : Nat) (h : a = b) : a + 1 = b + 1 := by
  rw [h]`,
    whatToTry:
      'Change the goal to a + 1 = b + 2. Lean will reject the proof, which shows that the checker is doing real work.',
  },
  {
    id: 'calculation',
    kicker: 'Calculation',
    title: 'Let ring do the algebra',
    summary:
      'The ring tactic proves identities that follow from the rules of addition and multiplication. Here it shows that doubling n is the same as adding n to itself.',
    code: `import Mathlib

example (n : Nat) : 2 * n = n + n := by
  ring`,
    whatToTry:
      'Try 3 * n = n + n + n. Then try an identity that is false and read the error message.',
  },
];

export const leanResources = [
  {
    label: 'Lean language and install guide',
    url: 'https://lean-lang.org/',
    note: 'The official project site, with documentation and setup instructions.',
  },
  {
    label: 'Mathlib',
    url: 'https://leanprover-community.github.io/',
    note: 'The community mathematics library used by most research formalisations.',
  },
  {
    label: 'Lean playground',
    url: leanPlayground,
    note: 'The official browser editor. Code is checked on Lean servers, not on this site.',
  },
];
