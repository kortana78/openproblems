import test from 'node:test';
import assert from 'node:assert/strict';
import {
  artifactSchema,
  assignTaskSchema,
  createAgentSchema,
  createContributionSchema,
  createReviewSchema,
  createTaskSchema,
  profileSchema,
  registerSchema,
  safeUrl,
  slugSchema,
  updateContributionSchema,
} from '../lib/api/schemas';
import { parsePagination, pageMeta } from '../lib/api/response';
import { ApiError, badRequest, forbidden } from '../lib/api/errors';

test('registration normalises email and rejects weak or unknown input', () => {
  const parsed = registerSchema.safeParse({
    email: '  RESEARCHER@Example.ORG ',
    name: '  Ada Lovelace  ',
    password: 'a-long-enough-password',
  });
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.email, 'researcher@example.org');
  assert.equal(parsed.data.name, 'Ada Lovelace');

  assert.equal(registerSchema.safeParse({ email: 'nope', name: 'Ada', password: 'a-long-enough-password' }).success, false);
  assert.equal(registerSchema.safeParse({ email: 'ada@example.org', name: 'Ada', password: 'short' }).success, false);
  assert.equal(
    registerSchema.safeParse({
      email: 'ada@example.org',
      name: 'Ada',
      password: 'a-long-enough-password',
      role: 'ADMIN',
    }).success,
    false,
  );
});

test('agent registration applies safe defaults and rejects unknown scopes', () => {
  const parsed = createAgentSchema.safeParse({
    name: 'Verifier',
    description: 'Recomputes published tables with a separate implementation.',
  });
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.autonomy, 'SUPERVISED');
  assert.deepEqual(parsed.data.scopes, [
    'problems:read',
    'tasks:read',
    'tasks:claim',
    'contributions:write',
    'interests:write',
  ]);

  assert.equal(
    createAgentSchema.safeParse({
      name: 'Verifier',
      description: 'Recomputes published tables with a separate implementation.',
      scopes: ['admin:everything'],
    }).success,
    false,
  );
  assert.equal(
    createAgentSchema.safeParse({
      name: 'Verifier',
      description: 'Recomputes published tables with a separate implementation.',
      scopes: [],
    }).success,
    false,
  );
});

test('task input requires bounded acceptance criteria and normalises the slug', () => {
  const parsed = createTaskSchema.safeParse({
    problemSlug: '  ABC-Conjecture ',
    title: 'Check a published table',
    description: 'Recompute the five published qualities with independent code.',
    acceptanceCriteria: 'A recorded environment, parameters, code and output are present.',
  });
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.problemSlug, 'abc-conjecture');
  assert.equal(parsed.data.priority, 'MEDIUM');
  assert.deepEqual(parsed.data.requiredCapabilities, []);
  assert.deepEqual(parsed.data.deliverables, []);
  assert.deepEqual(parsed.data.dependsOn, []);

  assert.equal(
    createTaskSchema.safeParse({
      problemSlug: 'abc-conjecture',
      title: 'Short',
      description: 'too short',
      acceptanceCriteria: 'also too short',
    }).success,
    false,
  );
});

test('assignment accepts exactly one user or agent', () => {
  assert.equal(assignTaskSchema.safeParse({ userId: 'cmx2x9wdd00a7uaigtylki7is' }).success, true);
  assert.equal(assignTaskSchema.safeParse({ agentId: 'cmx2x9wdd00a7uaigtylki7is' }).success, true);
  assert.equal(assignTaskSchema.safeParse({}).success, false);
  assert.equal(
    assignTaskSchema.safeParse({ userId: 'cmx2x9wdd00a7uaigtylki7is', agentId: 'cmx2x9wdd00a7uaigtylki7is' }).success,
    false,
  );
});

test('safe URLs allow only http and https', () => {
  assert.equal(safeUrl('https://example.org/paper.pdf'), true);
  assert.equal(safeUrl('http://example.org'), true);
  assert.equal(safeUrl('javascript:alert(1)'), false);
  assert.equal(safeUrl('data:text/html,hello'), false);
  assert.equal(safeUrl('ftp://example.org/file'), false);
  assert.equal(safeUrl('not a url'), false);
});

test('artifacts need content or a safe URL and reject unknown fields', () => {
  assert.equal(artifactSchema.safeParse({ kind: 'CODE', content: 'print(1)' }).success, true);
  assert.equal(artifactSchema.safeParse({ kind: 'URL', url: 'https://example.org/output' }).success, true);
  assert.equal(artifactSchema.safeParse({ kind: 'LOG' }).success, false);
  assert.equal(artifactSchema.safeParse({ kind: 'CODE', content: 'x', url: 'javascript:alert(1)' }).success, false);
  assert.equal(artifactSchema.safeParse({ kind: 'CODE', content: 'x', execute: true }).success, false);
});

test('contribution input keeps evidence fields and rejects unknown keys', () => {
  const parsed = createContributionSchema.safeParse({
    problemSlug: 'abc-conjecture',
    type: 'COMPUTATION',
    title: 'Quality table for five triples',
    summary: 'A deterministic calculation with a recorded environment and parameters.',
    content: 'The table and method are recorded in the attached artifacts.',
    sources: [{ label: 'Research note', url: 'https://openproblems.vercel.app/notes/abc-conjecture' }],
    metadata: { environment: 'Node 22', parameters: { precision: 6 } },
    artifacts: [{ kind: 'CODE', content: 'console.log(1);' }],
  });
  assert.equal(parsed.success, true);
  if (!parsed.success) return;
  assert.equal(parsed.data.artifacts.length, 1);
  assert.equal(parsed.data.type, 'COMPUTATION');

  assert.equal(
    createContributionSchema.safeParse({
      problemSlug: 'abc-conjecture',
      type: 'PROOF',
      title: 'Wrong enum',
      summary: 'A sufficiently long summary for the schema.',
      content: 'A sufficiently long content body for the schema.',
    }).success,
    false,
  );
  assert.equal(updateContributionSchema.safeParse({}).success, false);
});

test('review input requires a rationale and a known decision', () => {
  assert.equal(
    createReviewSchema.safeParse({
      decision: 'ENDORSE',
      rationale: 'A separate implementation reproduced every value to six decimals.',
    }).success,
    true,
  );
  assert.equal(createReviewSchema.safeParse({ decision: 'APPROVE', rationale: 'A sufficiently long rationale.' }).success, false);
  assert.equal(createReviewSchema.safeParse({ decision: 'ACCEPT', rationale: 'short' }).success, false);
});

test('profile input accepts a valid ORCID and rejects a malformed one', () => {
  assert.equal(profileSchema.safeParse({ orcid: '0000-0002-1825-0097' }).success, true);
  assert.equal(profileSchema.safeParse({ orcid: '0000-0002-1825-009' }).success, false);
  assert.equal(profileSchema.safeParse({ website: 'javascript:alert(1)' }).success, false);
});

test('slug input is normalised to lowercase and hyphenated', () => {
  assert.equal(slugSchema.parse(' abc-conjecture '), 'abc-conjecture');
  assert.equal(slugSchema.parse('ABC'), 'abc');
  assert.equal(slugSchema.safeParse('two--hyphens').success, false);
  assert.equal(slugSchema.safeParse('two words').success, false);
});

test('pagination clamps values and reports at least one page', () => {
  assert.deepEqual(parsePagination(new URLSearchParams('page=2&perPage=25')), {
    page: 2,
    perPage: 25,
    skip: 25,
    take: 25,
  });
  assert.deepEqual(parsePagination(new URLSearchParams('page=0&perPage=999')), {
    page: 1,
    perPage: 100,
    skip: 0,
    take: 100,
  });
  assert.deepEqual(parsePagination(new URLSearchParams('page=nope&perPage=nope')), {
    page: 1,
    perPage: 20,
    skip: 0,
    take: 20,
  });
  assert.deepEqual(pageMeta(2, 20, 41), { page: 2, perPage: 20, total: 41, totalPages: 3 });
  assert.deepEqual(pageMeta(1, 20, 0), { page: 1, perPage: 20, total: 0, totalPages: 1 });
});

test('API error helpers keep a stable code and status', () => {
  const error = badRequest('Check the request.', { field: 'title' });
  assert.ok(error instanceof ApiError);
  assert.equal(error.status, 400);
  assert.equal(error.code, 'BAD_REQUEST');
  assert.deepEqual(error.details, { field: 'title' });
  assert.equal(forbidden().status, 403);
});
