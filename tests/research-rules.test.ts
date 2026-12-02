import test from 'node:test';
import assert from 'node:assert/strict';
import {
  agentScopeDescriptions,
  agentScopes,
  allowedTaskTransitions,
  contributionTypeLabels,
  defaultAgentScopes,
  epistemicStatusDescriptions,
  epistemicStatusLabels,
  formatDate,
  formatDateTime,
  priorityLabels,
  reviewDecisionLabels,
  taskStatusDescriptions,
  taskStatusLabels,
  type TaskStatus,
} from '../lib/researchTypes';

const taskStatuses = Object.keys(taskStatusLabels) as TaskStatus[];

test('every task status has a label, a description and valid transitions', () => {
  assert.equal(taskStatuses.length, 9);
  for (const status of taskStatuses) {
    assert.ok(taskStatusLabels[status]);
    assert.ok(taskStatusDescriptions[status]);
    assert.ok(Array.isArray(allowedTaskTransitions[status]));
    for (const target of allowedTaskTransitions[status]) {
      assert.ok(taskStatusLabels[target], `${status} has an unknown transition to ${target}`);
      assert.notEqual(target, status, `${status} must not transition to itself`);
    }
  }

  assert.deepEqual(allowedTaskTransitions.ACCEPTED, []);
  assert.deepEqual(allowedTaskTransitions.CANCELLED, []);
  assert.ok(allowedTaskTransitions.OPEN.includes('CLAIMED'));
});

test('epistemic statuses keep explicit labels and descriptions', () => {
  assert.deepEqual(Object.keys(epistemicStatusLabels).sort(), [
    'COMPUTATIONALLY_SUPPORTED',
    'FORMALLY_VERIFIED',
    'INCONCLUSIVE',
    'INDEPENDENTLY_REPRODUCED',
    'PEER_REVIEWED',
    'PROPOSED',
    'REFUTED',
    'UNDER_INVESTIGATION',
  ]);
  for (const value of Object.values(epistemicStatusLabels)) assert.ok(value.length > 0);
  for (const value of Object.values(epistemicStatusDescriptions)) assert.ok(value.length > 20);
});

test('contribution, priority and review labels are complete', () => {
  assert.equal(Object.keys(contributionTypeLabels).length, 10);
  assert.deepEqual(Object.keys(priorityLabels), ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
  assert.equal(Object.keys(reviewDecisionLabels).length, 6);
});

test('agent scopes and their descriptions stay in step', () => {
  assert.deepEqual(defaultAgentScopes, [...agentScopes]);
  assert.deepEqual(Object.keys(agentScopeDescriptions).sort(), [...agentScopes].sort());
  for (const value of Object.values(agentScopeDescriptions)) assert.ok(value.length > 10);
});

test('date formatting fails soft on missing or invalid values', () => {
  assert.equal(formatDate(null), 'Not set');
  assert.equal(formatDate('not a date'), 'Not set');
  assert.equal(formatDateTime(undefined), 'Not set');
  assert.equal(formatDateTime('not a date'), 'Not set');
  assert.match(formatDate('2026-11-30T12:00:00.000Z'), /2026/);
  assert.match(formatDateTime('2026-11-30T12:00:00.000Z'), /2026/);
});
