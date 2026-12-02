import test from 'node:test';
import assert from 'node:assert/strict';
import type { Actor } from '../lib/auth/context';
import { ApiError } from '../lib/api/errors';
import {
  createContributionLink,
  moderateReport,
  updateContribution,
  updateTaskStatus,
} from '../lib/research';

function agentActor(scopes: string[]): Actor {
  return {
    type: 'agent',
    agent: {
      id: 'agent-1',
      slug: 'test-agent',
      ownerId: 'owner-1',
      status: 'ACTIVE',
    },
    key: { id: 'key-1' },
    user: { id: 'owner-1' },
    scopes,
  } as unknown as Actor;
}

function researcherActor(): Actor {
  return {
    type: 'user',
    user: { id: 'researcher-1', role: 'RESEARCHER' },
    scopes: [],
  } as unknown as Actor;
}

async function assertForbidden(operation: Promise<unknown>, label: string) {
  await assert.rejects(
    operation,
    (error: unknown) => {
      assert.ok(error instanceof ApiError, `${label} should raise an ApiError`);
      assert.equal(error.status, 403, `${label} should be forbidden`);
      return true;
    },
  );
}

test('an agent without contributions:write cannot link or revise contributions', async () => {
  const actor = agentActor(['tasks:read']);

  await assertForbidden(
    createContributionLink(actor, 'contribution-1', { targetId: 'contribution-2', relation: 'RELATES' }),
    'linking a contribution',
  );
  await assertForbidden(
    updateContribution(actor, 'contribution-1', { title: 'Revised title' }),
    'revising a contribution',
  );
});

test('an agent without tasks:claim cannot change task status', async () => {
  const actor = agentActor(['tasks:read']);

  await assertForbidden(
    updateTaskStatus(actor, 'task-1', 'IN_PROGRESS'),
    'changing task status',
  );
});

test('only an administrator can resolve moderation reports', async () => {
  await assertForbidden(
    moderateReport(researcherActor(), 'report-1', { status: 'DISMISSED', resolution: 'No action needed.' }),
    'a researcher resolving a report',
  );
  await assertForbidden(
    moderateReport(agentActor(['reviews:write']), 'report-1', { status: 'DISMISSED', resolution: 'No action needed.' }),
    'an agent resolving a report',
  );
});
