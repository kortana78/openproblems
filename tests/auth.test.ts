import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, passwordProblems, verifyPassword } from '../lib/auth/password';
import {
  AGENT_KEY_PREFIX,
  generateAgentKey,
  generateSessionToken,
  hashToken,
  parseAgentKey,
  tokenMatches,
} from '../lib/auth/keys';

test('password hashing is salted, verifiable and rejects the wrong password', async () => {
  const password = 'correct horse battery staple';
  const first = await hashPassword(password);
  const second = await hashPassword(password);

  assert.match(first, /^scrypt\$16384\$8\$1\$[a-f0-9]{32}\$[a-f0-9]{128}$/);
  assert.notEqual(first, second, 'each hash must use a fresh salt');
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword('wrong password', first), false);
  assert.equal(await verifyPassword(password, 'not-a-hash'), false);
});

test('password policy reports the minimum and maximum length', () => {
  assert.equal(passwordProblems('short'), 'Use at least 12 characters.');
  assert.equal(passwordProblems('a'.repeat(201)), 'Use at most 200 characters.');
  assert.equal(passwordProblems('a'.repeat(12)), null);
});

test('agent keys are prefixed, parseable and stored as a hash', () => {
  const generated = generateAgentKey();

  assert.ok(generated.token.startsWith(`${AGENT_KEY_PREFIX}_`));
  assert.equal(generated.prefix.length, 12);
  assert.equal(generated.keyHash, hashToken(generated.token));
  assert.match(generated.keyHash, /^[a-f0-9]{64}$/);
  assert.deepEqual(parseAgentKey(generated.token), { prefix: generated.prefix });
  assert.equal(tokenMatches(generated.token, generated.keyHash), true);
  assert.equal(tokenMatches(`${generated.token}x`, generated.keyHash), false);
  assert.equal(parseAgentKey('not-a-key'), null);
  assert.equal(parseAgentKey(`op_${generated.prefix}_short`), null);
});

test('session tokens are random and only their hash is stored', () => {
  const first = generateSessionToken();
  const second = generateSessionToken();

  assert.notEqual(first.token, second.token);
  assert.notEqual(first.token, first.tokenHash);
  assert.equal(first.tokenHash, hashToken(first.token));
  assert.match(first.tokenHash, /^[a-f0-9]{64}$/);
});
