import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

export const AGENT_KEY_PREFIX = 'op';

export type GeneratedAgentKey = {
  token: string;
  prefix: string;
  keyHash: string;
};

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function generateAgentKey(): GeneratedAgentKey {
  const prefix = randomBytes(6).toString('hex');
  const secret = randomBytes(32).toString('base64url');
  const token = `${AGENT_KEY_PREFIX}_${prefix}_${secret}`;
  return { token, prefix, keyHash: hashToken(token) };
}

export function parseAgentKey(token: string): { prefix: string } | null {
  const match = /^op_([a-f0-9]{12})_[A-Za-z0-9_-]{20,}$/.exec(token);
  return match ? { prefix: match[1] } : null;
}

export function tokenMatches(token: string, keyHash: string): boolean {
  const a = Buffer.from(hashToken(token), 'hex');
  const b = Buffer.from(keyHash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}

export function generateSessionToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString('base64url');
  return { token, tokenHash: hashToken(token) };
}
