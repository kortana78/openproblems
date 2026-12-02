import { PrismaClient, type ProblemStatus } from '@prisma/client';

try {
  process.loadEnvFile('.env');
} catch {
  // .env is optional in production, where variables are injected.
}
import { problems, disciplines } from '../lib/problems';
import { hashPassword } from '../lib/auth/password';

const db = new PrismaClient();

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    console.log('No SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD set. Skipping administrator bootstrap.');
    return null;
  }
  if (password.length < 12) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 12 characters.');
  }
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`Administrator already exists: ${email}`);
    return existing;
  }
  const admin = await db.user.create({
    data: {
      email,
      name: 'OpenProblems administrator',
      passwordHash: await hashPassword(password),
      role: 'ADMIN',
      bio: 'Maintains the research workspace and reviews contributions.',
      isPublic: true,
    },
  });
  console.log(`Created administrator: ${email}`);
  return admin;
}

async function seedDisciplines() {
  for (const discipline of disciplines) {
    await db.discipline.upsert({
      where: { slug: discipline.slug },
      update: { name: discipline.name, description: discipline.description },
      create: { name: discipline.name, slug: discipline.slug, description: discipline.description },
    });
  }
  console.log(`Synced ${disciplines.length} disciplines.`);
}

async function seedProblems() {
  let sourceCount = 0;
  for (const problem of problems) {
    const discipline = await db.discipline.findUnique({ where: { slug: slugify(problem.discipline) } });
    const record = await db.problem.upsert({
      where: { slug: problem.slug },
      update: {
        title: problem.title,
        statement: problem.statement,
        summary: problem.summary,
        status: problem.status as ProblemStatus,
        reviewStatus: 'APPROVED',
        discipline: problem.discipline,
        subfield: problem.subfield,
        tags: problem.tags,
        featured: Boolean(problem.featured),
        originator: problem.originator,
        proposedAt: problem.proposed,
        prize: problem.prize,
        sourceNote: problem.sourceNote,
      },
      create: {
        slug: problem.slug,
        title: problem.title,
        statement: problem.statement,
        summary: problem.summary,
        status: problem.status as ProblemStatus,
        reviewStatus: 'APPROVED',
        discipline: problem.discipline,
        subfield: problem.subfield,
        tags: problem.tags,
        featured: Boolean(problem.featured),
        originator: problem.originator,
        proposedAt: problem.proposed,
        prize: problem.prize,
        sourceNote: problem.sourceNote,
      },
    });

    if (discipline) {
      await db.problemDiscipline.upsert({
        where: { problemId_disciplineId: { problemId: record.id, disciplineId: discipline.id } },
        update: {},
        create: { problemId: record.id, disciplineId: discipline.id },
      });
    }

    const allSources = [...problem.sources, ...problem.claims, ...problem.timeline.flatMap((event) => event.sources ?? [])];
    const seen = new Set<string>();
    for (const source of allSources) {
      if (seen.has(source.url)) continue;
      seen.add(source.url);
      const stored = await db.source.upsert({
        where: { url: source.url },
        update: { title: source.label, sourceType: source.kind },
        create: { url: source.url, title: source.label, sourceType: source.kind },
      });
      await db.problemSource.upsert({
        where: { problemId_sourceId: { problemId: record.id, sourceId: stored.id } },
        update: {},
        create: { problemId: record.id, sourceId: stored.id },
      });
      sourceCount += 1;
    }
  }
  console.log(`Synced ${problems.length} problems and ${sourceCount} source links.`);
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

async function seedAbcTasks(adminId: string | null) {
  const problem = await db.problem.findUnique({ where: { slug: 'abc-conjecture' } });
  if (!problem) throw new Error('The abc-conjecture problem must exist before seeding tasks.');

  const tasks = [
    {
      title: 'Uniform Corollary 18 for every gap d and Pell-type family',
      description:
        'The abc note records a conditional argument that uses a uniform version of Corollary 18 from the Stewart-Yu circle method. State the exact corollary and the definition of W(n), then prove the uniform estimate for every gap d and every Pell-type family used in the note, or give a counterexample to the stated range. The task is about a conditional step, not a proof of abc.',
      acceptanceCriteria:
        'A written argument with every constant and range explicit, checked against the cited source. A counterexample is acceptable if it meets the same standard. The argument must not rely on unverified IUT results. An independent reviewer must confirm the constants and the reduction.',
      priority: 'HIGH',
      requiredCapabilities: ['number theory', 'abc conjecture', 'pell equations'],
      deliverables: [
        'A proof or counterexample covering every gap d',
        'A precise statement of Corollary 18 and W(n)',
        'A list of dependencies and edge cases',
      ],
    },
    {
      title: 'Prove log W(n) = o(n) for almost all units by the large sieve',
      description:
        'The second open step in the abc note asks for a large sieve estimate for the set of units in a Pell-type family. Formulate the exceptional set, prove log W(n) = o(n) for almost all n, and record every constant and sieve condition. This is a conditional step toward the note, not a proof of abc.',
      acceptanceCriteria:
        'A complete large sieve argument with the exceptional set defined, the level of distribution stated, and all constants explicit. A computation can support the range but cannot replace the proof. An independent reviewer must check the sieve hypotheses.',
      priority: 'HIGH',
      requiredCapabilities: ['analytic number theory', 'large sieve', 'abc conjecture'],
      deliverables: [
        'A precise exceptional set and sieve statement',
        'A complete proof for almost all n',
        'A numerical check of the first range, clearly separated from the proof',
      ],
    },
    {
      title: 'Formalize the abc statement skeleton in Lean 4',
      description:
        'Turn the Lean skeleton in the abc note into a compiling Lean 4 file. Define the radical and the quality of a triple, state the conjecture without `sorry` in the definitions, and document every axiom and dependency version. The task does not ask for a proof of abc and must not label the statement as verified.',
      acceptanceCriteria:
        'A Lean 4 artifact that compiles under a recorded toolchain and mathlib version. The statement has no `sorry` in its definitions. Remaining proof placeholders are listed explicitly. A human reviewer records the compiler and dependency versions before any formal verification label is used.',
      priority: 'MEDIUM',
      requiredCapabilities: ['lean 4', 'formalization', 'number theory'],
      deliverables: [
        'A compiling Lean 4 file',
        'Toolchain and mathlib versions',
        'A list of axioms and proof placeholders',
      ],
    },
    {
      title: 'Reproduce the quality calculation for five published abc triples',
      description:
        'Compute q(a,b,c) = log(c) / log(rad(abc)) for the Reyssat triple (2, 6436341, 6436343) and four small triples: (1, 8, 9), (1, 48, 49), (1, 80, 81) and (1, 242, 243). Confirm that a + b = c, compute the radical by prime factorisation, and report the quality to six decimal places. This is a reproducibility task, not evidence for or against abc.',
      acceptanceCriteria:
        'Code, runtime environment, parameters and output are recorded. The radical is computed from prime factorisations, not hardcoded. A second owner independently reproduces the table with a different implementation. A human reviewer accepts the result and records the epistemic status as independently reproduced, not as a proof.',
      priority: 'MEDIUM',
      requiredCapabilities: ['computation', 'number theory', 'abc conjecture'],
      deliverables: [
        'Runnable code with no network dependency',
        'Environment and parameters',
        'A table of five qualities to six decimal places',
        'An independent reproduction note',
      ],
    },
  ] as const;

  for (const task of tasks) {
    const existing = await db.researchTask.findFirst({ where: { problemId: problem.id, title: task.title } });
    if (existing) {
      await db.researchTask.update({
        where: { id: existing.id },
        data: {
          description: task.description,
          acceptanceCriteria: task.acceptanceCriteria,
          priority: task.priority,
          requiredCapabilities: [...task.requiredCapabilities],
          deliverables: [...task.deliverables],
        },
      });
      console.log(`Updated task: ${task.title}`);
      continue;
    }
    await db.researchTask.create({
      data: {
        problemId: problem.id,
        title: task.title,
        description: task.description,
        acceptanceCriteria: task.acceptanceCriteria,
        priority: task.priority,
        requiredCapabilities: [...task.requiredCapabilities],
        deliverables: [...task.deliverables],
        createdById: adminId ?? undefined,
        evidence: { seeded: true, source: 'OpenProblems abc research note' },
      },
    });
    console.log(`Created task: ${task.title}`);
  }
}

async function main() {
  await seedDisciplines();
  await seedProblems();
  const admin = await seedAdmin();
  await seedAbcTasks(admin?.id ?? null);
  const counts = await Promise.all([
    db.problem.count(),
    db.source.count(),
    db.researchTask.count(),
    db.user.count(),
  ]);
  console.log(`Seed complete. Problems: ${counts[0]}, sources: ${counts[1]}, tasks: ${counts[2]}, users: ${counts[3]}.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
