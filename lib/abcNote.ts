import type { LeanLab } from './leanLabs';

export const abcNoteMeta = {
  title: 'The abc conjecture: what is proved, what is open, and one route through units',
  shortTitle: 'abc: what is proved and what is open',
  description:
    'A research note on the abc conjecture: the unconditional bounds, the disputed IUT claim, two proposed unit-family directions, and a machine-checked Lean skeleton.',
  updated: '24 November 2026',
  readingTime: '14 min read',
  href: '/notes/abc-conjecture',
};

export type AbcResult = {
  year: string;
  kind: 'Theorem' | 'Preprint';
  title: string;
  detail: string;
  caveat: string;
  sourceLabel: string;
  sourceUrl: string;
};

export const abcResults: AbcResult[] = [
  {
    year: '2001',
    kind: 'Theorem',
    title: 'A classical unconditional bound',
    detail:
      'Let R = rad(abc). For every coprime triple a + b = c, Stewart and Yu prove log c <= K R^(1/3) (log R)^3 for an absolute constant K. This is a strong unconditional bound of this form.',
    caveat:
      'It is a theorem about every triple, but the exponent is 1/3, not 1. It does not prove abc.',
    sourceLabel: 'Stewart and Yu, On the abc conjecture II, Duke Math. J. 108 (2001)',
    sourceUrl: 'https://doi.org/10.1215/S0012-7094-01-10815-6',
  },
  {
    year: '2018',
    kind: 'Preprint',
    title: 'Non-Wieferich primes under abc',
    detail:
      'Assume abc for number fields. Then for certain units in a number field of class number one, there are infinitely many non-Wieferich primes.',
    caveat:
      'The result is conditional on abc for number fields. It is evidence for the unit-family route, not an unconditional proof.',
    sourceLabel: 'Kotyada and Muthukrishnan, Non-Wieferich primes in number fields and ABC conjecture',
    sourceUrl: 'https://arxiv.org/abs/1610.00488',
  },
  {
    year: '2020',
    kind: 'Preprint',
    title: 'A restricted abc statement is enough',
    detail:
      'van Frankenhuijsen proves two reduction theorems over general number fields. A restricted abc conjecture, in either of two senses, would imply the full abc conjecture.',
    caveat:
      'The reductions are unconditional. The restricted inputs are not known.',
    sourceLabel: 'van Frankenhuijsen, Two Restricted ABC Conjectures',
    sourceUrl: 'https://arxiv.org/abs/2010.09493',
  },
  {
    year: '2024/2026',
    kind: 'Preprint',
    title: 'Almost all triples, with a power saving',
    detail:
      'For fixed epsilon > 0, the number of coprime triples (a, b, c) in [1, X]^3 with a + b = c and rad(abc) < c^(1 - epsilon) is O(X^(33/50)). This is a power-saving bound on the exceptional set.',
    caveat:
      'A sparse exceptional set is not an empty one. The conjecture needs a bound for every triple, not a density statement. Later work sharpens the exponent.',
    sourceLabel: 'Browning, Lichtman and Teräväinen, Bounds on the exceptional set in the abc conjecture',
    sourceUrl: 'https://arxiv.org/abs/2410.12234',
  },
  {
    year: '2025',
    kind: 'Preprint',
    title: 'The elementary almost-all argument',
    detail:
      'Lichtman gives an expository proof of the classical O(N^(2/3)) bound using de Bruijn\'s radical estimate. It makes precise the sense in which abc holds for almost all triples.',
    caveat:
      'Almost all is a density statement. It does not exclude a single infinite family of counterexamples.',
    sourceLabel: 'Lichtman, The abc conjecture is true almost always',
    sourceUrl: 'https://arxiv.org/abs/2505.13991',
  },
  {
    year: '2025/2026',
    kind: 'Preprint',
    title: 'Wieferich primes in number fields',
    detail:
      'Fellini and Murty connect the Ankeny-Artin-Chowla conjecture to number field Wieferich primes. Under abc for number fields, they prove infinitely many non-Wieferich prime ideals for any fixed non-root-of-unity alpha. Under a weaker hypothesis they give a lower bound of order log x / log log x.',
    caveat:
      'The unconditional lower bound concerns non-Wieferich primes. The infinitude result is conditional on abc for number fields.',
    sourceLabel:
      'Fellini and Murty, Wieferich primes in number fields and the conjectures of Ankeny-Artin-Chowla and Mordell',
    sourceUrl: 'https://arxiv.org/abs/2508.08472',
  },
];

export type AbcTask = {
  id: string;
  label: string;
  title: string;
  direction: string;
  body: string;
  needs: string[];
  caution: string;
};

export const abcOpenTasks: AbcTask[] = [
  {
    id: 'universality',
    label: 'Open task A',
    title: 'One uniform statement for every real quadratic field',
    direction:
      'Universality: show that Corollary 18 holds for every gap d and every Pell-type family over any real quadratic field. Then "abc for all unit families" becomes one uniform statement about Lucas-Wieferich primes.',
    body:
      'A Pell-type family over a real quadratic field K = Q(sqrt(d)) comes with a fundamental unit epsilon_d and a Lucas sequence. In one natural formulation, a prime ideal p of K is a Lucas-Wieferich prime for the family when epsilon_d^(N(p) - 1) is congruent to 1 modulo p^2. The exact congruence and normalisation are part of what must be fixed. The proposed task is to prove the uniform bound labelled Corollary 18 for every gap d and every such family. If that is done, the separate abc statements for unit families would become one statement about Lucas-Wieferich primes.',
    needs: [
      'The exact statement of Corollary 18, including its quantifiers and constants.',
      'The definition of a Pell-type family and of the gap d.',
      'The Lucas sequence attached to the fundamental unit, and the precise Wieferich congruence.',
      'Whether the statement is over Q or over a general number field, and how the norm is normalised.',
      'A proof that the bound is uniform in d, not just for each fixed d.',
    ],
    caution:
      'A proof for one d, a computation up to a large norm, or a restatement of abc for a single family would not satisfy the task. The word "every" is doing the work.',
  },
  {
    id: 'averaged',
    label: 'Open task B',
    title: 'A sublinear count for almost all units',
    direction:
      'The averaged theorem: prove log W(n) = o(n) for almost all units, using the large sieve. That would be a genuinely new unconditional result.',
    body:
      'The large sieve bounds how often a sequence can lie in many residue classes. The proposed task is to use it to prove a sublinear logarithmic count for Wieferich primes across almost all units. The count W(n) and the phrase "almost all units" need precise definitions before the statement has a truth value. The definition matters because the strength of the statement depends on what W(n) counts.',
    needs: [
      'What W(n) counts: prime ideals, unit indices, exceptional units, or something else.',
      'The ordering of the units, for example by norm or by height.',
      'The meaning of "almost all units": density, natural density, or a measure on a family.',
      'The large-sieve setting, including the modulus and the residue classes.',
      'Whether the result is conditional on abc or unconditional, and for which families.',
    ],
    caution:
      'The direction is recorded as a target, not as a theorem. Without a definition of W(n), the statement cannot be checked or formalised.',
  },
];

export type AbcSource = {
  kind: string;
  label: string;
  url: string;
  note: string;
};

export const abcSources: AbcSource[] = [
  {
    kind: 'Primary',
    label: 'Mochizuki, Inter-universal Teichmüller Theory I (author PDF)',
    url: 'https://www.kurims.kyoto-u.ac.jp/~motizuki/Inter-universal%20Teichmuller%20Theory%20I.pdf',
    note: 'The first of the four IUT papers. The claimed proof is disputed.',
  },
  {
    kind: 'Published claim',
    label: 'Mochizuki, IUT Theory I, PRIMS 57(1), 2021',
    url: 'https://doi.org/10.4171/prims/57-1-1',
    note: 'The published version. Publication is not the same as acceptance by the field.',
  },
  {
    kind: 'Critique',
    label: 'Scholze and Stix, Why abc is still a conjecture',
    url: 'https://www.math.uni-bonn.de/people/scholze/WhyABCisStillaConjecture.pdf',
    note: 'A detailed critique of a key compatibility step in the IUT argument.',
  },
  {
    kind: 'Theorem',
    label: 'Stewart and Yu, On the abc conjecture II, Duke Math. J. 108 (2001)',
    url: 'https://doi.org/10.1215/S0012-7094-01-10815-6',
    note: 'A strong unconditional bound of the form log c <= K R^(1/3) (log R)^3.',
  },
  {
    kind: 'Preprint',
    label: 'Browning, Lichtman and Teräväinen, Bounds on the exceptional set in the abc conjecture',
    url: 'https://arxiv.org/abs/2410.12234',
    note: 'A power-saving bound O(X^(33/50)) on exceptional triples.',
  },
  {
    kind: 'Preprint',
    label: 'Lichtman, The abc conjecture is true almost always',
    url: 'https://arxiv.org/abs/2505.13991',
    note: 'An expository proof of the classical O(N^(2/3)) bound.',
  },
  {
    kind: 'Preprint',
    label: 'van Frankenhuijsen, Two Restricted ABC Conjectures',
    url: 'https://arxiv.org/abs/2010.09493',
    note: 'Reduction theorems over general number fields.',
  },
  {
    kind: 'Preprint',
    label: 'Kotyada and Muthukrishnan, Non-Wieferich primes in number fields and ABC conjecture',
    url: 'https://arxiv.org/abs/1610.00488',
    note: 'Conditional on abc for number fields, infinitely many non-Wieferich primes for certain units.',
  },
  {
    kind: 'Preprint',
    label:
      'Fellini and Murty, Wieferich primes in number fields and the conjectures of Ankeny-Artin-Chowla and Mordell',
    url: 'https://arxiv.org/abs/2508.08472',
    note: 'Connects AAC to number field Wieferich primes, with conditional and unconditional lower bounds.',
  },
  {
    kind: 'Further reading',
    label: 'Bernert, The exceptional set in the abc conjecture',
    url: 'https://arxiv.org/abs/2506.13364',
    note: 'A sharper exponent for the exceptional set.',
  },
  {
    kind: 'Further reading',
    label: 'Li, On the exceptional set in the abc conjecture',
    url: 'https://arxiv.org/abs/2507.02885',
    note: 'A further improvement of the exceptional-set exponent.',
  },
  {
    kind: 'Further reading',
    label: 'Pasten, The largest prime factor of n^2 + 1 and improvements on subexponential ABC',
    url: 'https://arxiv.org/abs/2312.03566',
    note: 'Subexponential abc bounds in a special range.',
  },
  {
    kind: 'Survey',
    label: 'Granville and Tucker, It is as easy as abc, Notices of the AMS',
    url: 'https://www.ams.org/notices/200210/fea-granville.pdf',
    note: 'A readable survey of consequences and heuristics.',
  },
];

export const abcLeanLab: LeanLab = {
  id: 'abc-radical',
  kicker: 'Formal skeleton',
  title: 'rad, abc, and checked computations',
  summary:
    'This file defines the radical, states the abc conjecture in an integer-exponent form, and machine-checks small values. The definition ABC is a statement, not a proof.',
  code: `namespace ABC

/-- A computable primality test for small examples. -/
def isPrime (n : Nat) : Bool :=
  if n < 2 then false
  else
    (List.range (n - 1)).all (fun k =>
      let d := k + 2
      d >= n || n % d != 0)

/-- Product of a list of naturals. -/
def prod : List Nat -> Nat
  | [] => 1
  | x :: xs => x * prod xs

/-- The primes dividing n, without repetition. -/
def primeFactors (n : Nat) : List Nat :=
  (List.range (n + 1)).filter (fun p => isPrime p && decide (2 <= p) && n % p == 0)

/-- The radical of n: the product of its distinct prime divisors. -/
def rad (n : Nat) : Nat :=
  if n = 0 then 0 else prod (primeFactors n)

/-- Coprimality, written without importing a library. -/
def Coprime (a b : Nat) : Prop := Nat.gcd a b = 1

/--
The abc conjecture, in an integer-exponent form.

For every rational exponent n / m > 1 there is a constant K such that
every coprime triple a + b = c satisfies c ^ m <= K * rad (a * b * c) ^ n.
This is a statement, not a theorem. No proof of ABC is given here.
-/
def ABC : Prop :=
  forall (m n : Nat), 0 < m -> m < n ->
    exists K : Nat, forall (a b c : Nat),
      0 < a -> 0 < b -> a + b = c -> Coprime a b ->
        c ^ m <= K * (rad (a * b * c)) ^ n

-- Checked computations. Each example is proved by evaluation.
#eval rad 12
#eval rad 64

example : rad 0 = 0 := by decide
example : rad 1 = 1 := by decide
example : rad 6 = 6 := by decide
example : rad 12 = 6 := by decide
example : rad 30 = 30 := by decide
example : rad 64 = 2 := by decide
example : rad 97 = 97 := by decide

-- A concrete instance of the inequality inside ABC, with m = 1 and n = 2.
example : (3 : Nat) ^ 1 <= 1 * (rad (1 * 2 * 3)) ^ 2 := by decide

end ABC`,
  whatToTry:
    'Change rad 12 to rad 18 and run it. Then change the final inequality to a false one and read the error. The checker verifies arithmetic; it does not prove ABC.',
};

export const abcFurtherDirections = [
  {
    label: 'Definitions first',
    detail:
      'The exact statement of Corollary 18 and the definition of W(n) are not fixed in the material supplied for this note. A precise definition is the first contribution.',
  },
  {
    label: 'Uniformity',
    detail:
      'A proof for one gap d is not the task. The task asks for a bound that holds for every gap and every Pell-type family, with the dependence on d made explicit.',
  },
  {
    label: 'Averaging',
    detail:
      'The large sieve is a tool, not a result. The averaged theorem needs a stated range, a modulus and an error term before it can be assessed.',
  },
  {
    label: 'Formalisation',
    detail:
      'A Lean statement that compiles is useful even when the proof is open. The statement must include the field, the unit, the prime ideal and the congruence.',
  },
];
