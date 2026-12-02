import test from 'node:test';
import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';

try {
  process.loadEnvFile('.env');
} catch {
  // CI and production inject variables directly.
}

const enabled = process.env.OPENPROBLEMS_TEST_DB === '1' && Boolean(process.env.DATABASE_URL);
const skip = enabled ? false : 'Set OPENPROBLEMS_TEST_DB=1 and DATABASE_URL to run database integration tests.';

test('the seeded database holds the catalogue and the four abc tasks', { skip }, async () => {
  const db = new PrismaClient();
  try {
    const [problems, disciplines, sources, abc, tasks] = await Promise.all([
      db.problem.count(),
      db.discipline.count(),
      db.source.count(),
      db.problem.findUnique({ where: { slug: 'abc-conjecture' } }),
      db.researchTask.findMany({
        where: { problem: { slug: 'abc-conjecture' } },
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    assert.ok(problems >= 118, `expected at least 118 problems, found ${problems}`);
    assert.ok(disciplines >= 10, `expected at least 10 disciplines, found ${disciplines}`);
    assert.ok(sources > 100, `expected seeded sources, found ${sources}`);
    assert.ok(abc, 'the abc problem must exist');
    assert.ok(tasks.length >= 4, `expected four seeded abc tasks, found ${tasks.length}`);

    const titles = tasks.map((task) => task.title);
    assert.ok(titles.some((title) => title.includes('Corollary 18')));
    assert.ok(titles.some((title) => title.includes('large sieve')));
    assert.ok(titles.some((title) => title.includes('Lean 4')));
    assert.ok(titles.some((title) => title.includes('five published abc triples')));

    for (const task of tasks) {
      assert.ok(task.description.length >= 20);
      assert.ok(task.acceptanceCriteria.length >= 20);
      assert.ok(task.deliverables.length >= 1);
      assert.ok(task.requiredCapabilities.length >= 1);
    }
  } finally {
    await db.$disconnect();
  }
});

test('the public workspace service returns the abc workspace', { skip }, async () => {
  const { getWorkspace } = await import('../lib/research');
  const workspace = await getWorkspace('abc-conjecture');

  assert.equal(workspace.configured, true);
  assert.ok(workspace.tasks.length >= 4);
  assert.ok(workspace.stats.openTasks >= 1);
  assert.ok(workspace.stats.participants >= 1);
  assert.ok(workspace.tasks.every((task) => task.problemSlug === 'abc-conjecture'));
  assert.ok(workspace.tasks.every((task) => task.acceptanceCriteria.length > 0));
  assert.ok(
    workspace.contributions.every((contribution) =>
      ['HYPOTHESIS', 'PROOF_ATTEMPT', 'COUNTEREXAMPLE', 'COMPUTATION', 'LEAN', 'LITERATURE', 'PARTIAL_RESULT', 'ALGORITHM', 'DATASET', 'COMMENT'].includes(contribution.type),
    ),
  );
});

test('independent reproduction status is backed by a recorded review', { skip }, async () => {
  const db = new PrismaClient();
  try {
    const contributions = await db.contribution.findMany({
      where: { status: 'INDEPENDENTLY_REPRODUCED' },
      include: { reviews: true },
    });

    for (const contribution of contributions) {
      const backing = contribution.reviews.filter((review) => review.statusAfter === 'INDEPENDENTLY_REPRODUCED');
      assert.ok(
        backing.length > 0,
        `contribution ${contribution.id} is independently reproduced without a recorded review`,
      );
    }
  } finally {
    await db.$disconnect();
  }
});
