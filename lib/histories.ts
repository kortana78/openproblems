import type { Problem } from './problems';

export const histories: Record<string, string> = {
  'riemann-hypothesis': 'Riemann published an eight page paper in 1859 that connected the distribution of primes to a complex function. A century later the Clay Institute made it one of seven prize problems, and the claim has attracted both serious programmes and many rejected announcements ever since.',
  'p-versus-np': 'The question grew out of work in the 1960s on what makes computation hard. Stephen Cook and Leonid Levin independently formulated it in the early 1970s, and the Clay Institute added it to its prize list in 2000.',
  'navier-stokes-existence-and-smoothness': 'The equations date to the nineteenth century, but the precise existence question was written down as a prize problem in 2000. Engineers had used the equations for decades before mathematicians could say whether smooth solutions always exist.',
  'twin-prime-conjecture': 'The idea appears in ancient speculation about primes, but the modern statement was formalised in the nineteenth century. A breakthrough came in 2013 when Yitang Zhang proved that some bounded gap occurs infinitely often, opening a new chapter.',
  'goldbach-conjecture': 'Goldbach wrote to Euler in 1742 with a claim about sums of primes. Euler reframed it, and the version we know today survived for nearly three centuries without a general proof, while the weaker three prime version was settled in the twentieth century.',
  collatz: 'The rule was circulated orally in the 1930s and is often named after Lothar Collatz, who studied it. Its resistance to proof made it a favourite example of a problem that a child can understand and experts cannot settle.',
  'abc-conjecture': 'The conjecture emerged in the 1980s from work by Oesterle and Masser on integer sums and prime factors. Shinichi Mochizuki posted a claimed proof in 2012, and the four papers were published in PRIMS in 2021. Acceptance remains divided, which makes it one of the most discussed disputes in modern number theory.',
  'hodge-conjecture': 'Hodge proposed the relationship in 1950 while developing the theory of harmonic forms. It sat at the edge of algebraic geometry for decades before being named a Millennium Prize problem.',
  'poincare-conjecture': 'Poincare posed the question in 1904 while studying the topology of three dimensional spaces. Perelman settled it in 2002 using Ricci flow, then declined the associated prize.',
  'fermats-last-theorem': 'Fermat wrote the claim in the margin of a book in the seventeenth century, adding that the margin was too small for the proof. It took more than three hundred years and the machinery of elliptic curves to finally supply one.',
  'four-color-theorem': 'A student asked about colouring maps in 1852. The first accepted proof in 1976 relied on checking many cases by computer, which sparked a long debate about what counts as a mathematical proof.',
  'kepler-conjecture': 'Kepler argued in 1611 that the common way of stacking cannonballs was densest. It became a theorem only in the late twentieth century, after Thomas Hales combined analysis with large computation and later formal verification.',
  'one-way-functions': 'The idea was formalised in the 1970s as cryptography moved from art to mathematics. Diffie and Hellman, and later Goldwasser and Micali, made precise what it should mean for a function to be easy to compute and hard to invert.',
  'integer-factorization': 'Factoring is as old as arithmetic, but its modern importance comes from public key cryptography. The 1977 RSA paper turned an ancient nuisance into the foundation of global secure communication.',
  'rsa-assumption': 'RSA was invented by Rivest, Shamir and Adleman in 1977. Its designers separated the practical question from the mathematical one, noting that breaking the system might be easier than factoring but no such shortcut is known.',
  'rsa-factoring-challenge': 'RSA Laboratories published a list of challenge numbers in 1991 to measure progress in factoring. As records fell, the list became a public scoreboard until it was retired in 2007.',
  'bitcoin-puzzle-transaction': 'An anonymous user funded 256 addresses in 2015 with keys chosen from progressively larger ranges. The creator described it as a crude measuring instrument for the cracking strength of the community.',
  'monty-hall-problem': 'The puzzle appeared in a statistics letter in 1975 and became famous in 1990 when a newspaper columnist explained that switching doors was better. Thousands of readers wrote in to disagree.',
  'birthday-paradox': 'The observation that 23 people are enough for a likely shared birthday has been circulated in probability courses for decades. It is called a paradox only because the answer feels too small.',
  'tower-of-hanoi': 'Edouard Lucas published the puzzle in 1883 with a story about monks moving sixty four golden discs. The story is folklore, but the recursion it illustrates became a standard teaching example.',
  'origin-of-life': 'The question took its modern form after Darwin, when scientists began asking how a self reproducing chemistry could arise before cells existed. The discovery of catalytic RNA in the late twentieth century changed the terms of the debate.',
  'protein-folding-problem': 'Anfinsen showed in the 1950s that a protein sequence contains the information needed for its folded shape. Decades of experimental and computational work culminated in learned predictors that transformed the field around 2020.',
  'hard-problem-of-consciousness': 'Chalmers named the hard problem in 1995 to separate the mechanical question of how the brain processes information from the question of why there is subjective experience at all.',
  'fermi-paradox': 'Enrico Fermi asked the question during a lunchtime conversation in 1950. It later spread through astronomy and philosophy as a compact way to hold together a vast and unresolved tension.',
  'quantum-gravity': 'The clash between general relativity and quantum mechanics became unavoidable in the twentieth century as physicists studied black holes and the early universe. Several research programmes grew around the problem without a consensus solution.',
  'black-hole-information-paradox': 'Hawking raised the issue in the 1970s with a calculation suggesting that black holes radiate thermally. The debate has since involved holography, string theory and carefully constructed toy models.',
  'climate-sensitivity': 'Researchers have argued about how strongly the climate responds to greenhouse gases since the nineteenth century. Modern estimates narrow the range but the problem combines physics, feedbacks and imperfect observations.',
  'general-equilibrium-existence': 'Arrow and Debreu proved existence in 1954 using fixed point theorems. Their result gave economics a rigorous foundation for talking about markets as a whole.',
  'stock-return-predictability': 'The efficient market hypothesis made the question central in finance. Long run data show both persistent regularities and a stubborn inability to exploit them reliably.',
  'post-quantum-cryptography': 'Shor algorithm made the threat concrete in 1994. Standards bodies began a public competition years later, and the first selected schemes were published in the 2020s as institutions began migrating.',
  'shor-algorithm-quantum-factoring': 'Peter Shor discovered the algorithm in 1994 while working at Bell Labs. It was one of the first results to show that a quantum computer would do something genuinely useful that classical machines seem unable to do.',
  'erdos-prize-problems': 'Paul Erdos offered hundreds of small cash rewards for questions he could not solve. The prizes were a personal incentive, and a modern database now tracks which remain open.',
  'legendres-conjecture': 'Legendre stated the prime between squares claim at the end of the eighteenth century. It remains beyond reach even though the prime number theorem gives a much coarser guarantee.',
  'bunyakovsky-conjecture': 'Bunyakovsky formulated his conjecture in 1857, decades before large scale computation made prime values of polynomials easy to explore numerically.',
  'polignac-conjecture': 'Polignac proposed the general gap statement in 1849. The twin prime case became famous, and the bounded gap breakthrough of 2013 finally gave partial support for the wider claim.',
  'catalan-conjecture': 'Catalan posed the consecutive powers question in 1844. It resisted elementary methods and was finally settled by Mihailescu in 2002 using sophisticated algebraic number theory.',
  'green-tao-theorem': 'The result was announced in 2008 after Green and Tao combined Szemeredi theorem with a way to model the primes inside a denser set. It resolved a question that had been open for decades.',
  'erdos-discrepancy-problem': 'Erdos posed the discrepancy question in 1932. Tao solved it in 2015, bringing tools from ergodic theory and a clever entropy argument to a problem about plus and minus signs.',
  'glass-transition': 'The puzzling behaviour of supercooled liquids was noticed in the early twentieth century. Different theories still compete to explain whether the transition is a true thermodynamic event.',
  'arrow-of-time': 'Boltzmann connected the one way flow of time to entropy in the nineteenth century. The question remains open because the fundamental equations do not by themselves pick out a direction.',
};

export function getHistory(p: Problem): string {
  if (histories[p.slug]) return histories[p.slug];
  const first = p.timeline[0];
  if (first) {
    const origin = p.originator ? ` It is associated with ${p.originator}.` : '';
    return `The record begins in ${first.date}. ${first.detail}${origin}`;
  }
  const origin = p.originator ? ` It is associated with ${p.originator}.` : '';
  return `This question arose from work in ${p.subfield.toLowerCase()}. Its exact origin is not established here.${origin}`;
}
