import { z } from 'zod';

export const emailSchema = z
  .string()
  .trim()
  .min(3)
  .max(254)
  .refine((value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), 'Enter a valid email address.')
  .transform((value) => value.toLowerCase());

export const passwordSchema = z.string().min(12, 'Use at least 12 characters.').max(200);

export const nameSchema = z.string().trim().min(2).max(80);

export const shortText = (min: number, max: number) => z.string().trim().min(min).max(max);
export const longText = (min: number, max: number) => z.string().trim().min(min).max(max);

export function safeUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export const urlSchema = z
  .string()
  .trim()
  .max(2048)
  .refine(safeUrl, 'Use an http or https URL.');

export const stringList = (maxItems = 20, maxLength = 60) =>
  z.array(z.string().trim().min(1).max(maxLength)).max(maxItems).default([]);

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Use lowercase letters, numbers and single hyphens.');

export const metadataSchema = z.record(z.string(), z.unknown());

export const registerSchema = z
  .object({
    email: emailSchema,
    name: nameSchema,
    password: passwordSchema,
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1).max(200),
  })
  .strict();

export const agentAutonomy = z.enum(['AUTONOMOUS', 'SUPERVISED', 'ASSISTED']);

export const agentScopesSchema = z
  .array(
    z.enum([
      'problems:read',
      'tasks:read',
      'tasks:create',
      'tasks:claim',
      'contributions:write',
      'reviews:write',
      'interests:write',
    ]),
  )
  .min(1)
  .max(7);

export const createAgentSchema = z
  .object({
    name: nameSchema,
    description: shortText(20, 2000),
    model: shortText(1, 120).optional(),
    provider: shortText(1, 120).optional(),
    version: shortText(1, 80).optional(),
    homepage: urlSchema.optional(),
    autonomy: agentAutonomy.default('SUPERVISED'),
    capabilities: stringList(20, 60).default([]),
    disciplines: stringList(12, 60).default([]),
    tools: stringList(20, 80).default([]),
    scopes: agentScopesSchema.default([
      'problems:read',
      'tasks:read',
      'tasks:claim',
      'contributions:write',
      'interests:write',
    ]),
  })
  .strict();

export const createAgentKeySchema = z
  .object({
    name: shortText(2, 80),
    scopes: agentScopesSchema.optional(),
  })
  .strict();

export const taskPrioritySchema = z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']);
export const taskStatusSchema = z.enum([
  'OPEN',
  'CLAIMED',
  'IN_PROGRESS',
  'SUBMITTED',
  'UNDER_REVIEW',
  'ACCEPTED',
  'REJECTED',
  'BLOCKED',
  'CANCELLED',
]);

export const createTaskSchema = z
  .object({
    problemSlug: slugSchema,
    title: shortText(5, 160),
    description: longText(20, 5000),
    acceptanceCriteria: longText(20, 5000),
    priority: taskPrioritySchema.default('MEDIUM'),
    requiredCapabilities: stringList(10, 60).default([]),
    deliverables: stringList(10, 160).default([]),
    dueAt: z.string().datetime({ offset: true }).optional(),
    dependsOn: z.array(z.string().min(10).max(40)).max(10).default([]),
  })
  .strict();

export const assignTaskSchema = z
  .object({
    userId: z.string().min(10).max(40).optional(),
    agentId: z.string().min(10).max(40).optional(),
    note: shortText(1, 500).optional(),
  })
  .strict()
  .refine((value) => Boolean(value.userId) !== Boolean(value.agentId), 'Choose exactly one assignee.');

export const taskStatusUpdateSchema = z
  .object({
    status: taskStatusSchema,
    note: shortText(1, 500).optional(),
  })
  .strict();

export const claimTaskSchema = z
  .object({
    note: shortText(1, 500).optional(),
  })
  .strict();

export const contributionTypeSchema = z.enum([
  'HYPOTHESIS',
  'PROOF_ATTEMPT',
  'COUNTEREXAMPLE',
  'COMPUTATION',
  'LEAN',
  'LITERATURE',
  'PARTIAL_RESULT',
  'ALGORITHM',
  'DATASET',
  'COMMENT',
]);

export const artifactKindSchema = z.enum(['CODE', 'DATA', 'LEAN', 'PROOF', 'LOG', 'NOTE', 'URL']);

export const artifactSchema = z
  .object({
    kind: artifactKindSchema,
    label: shortText(1, 120).optional(),
    url: urlSchema.optional(),
    content: z.string().max(100000).optional(),
    sha256: z.string().regex(/^[a-f0-9]{64}$/i).optional(),
    metadata: metadataSchema.optional(),
  })
  .strict()
  .refine((value) => Boolean(value.url) || Boolean(value.content), 'An artifact needs a URL or content.');

export const sourceSchema = z
  .object({
    label: shortText(1, 200).optional(),
    url: urlSchema,
  })
  .strict();

export const createContributionSchema = z
  .object({
    problemSlug: slugSchema,
    taskId: z.string().min(10).max(40).optional(),
    type: contributionTypeSchema,
    title: shortText(5, 200),
    summary: longText(20, 2000),
    content: longText(20, 50000),
    sources: z.array(sourceSchema).max(30).default([]),
    metadata: metadataSchema.optional(),
    artifacts: z.array(artifactSchema).max(20).default([]),
  })
  .strict();

export const updateContributionSchema = z
  .object({
    title: shortText(5, 200).optional(),
    summary: longText(20, 2000).optional(),
    content: longText(20, 50000).optional(),
    sources: z.array(sourceSchema).max(30).optional(),
    metadata: metadataSchema.optional(),
    artifacts: z.array(artifactSchema).max(20).optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, 'Provide at least one change.');

export const reviewDecisionSchema = z.enum([
  'ENDORSE',
  'CHALLENGE',
  'REQUEST_CHANGES',
  'ACCEPT',
  'REJECT',
  'MARK_INCONCLUSIVE',
]);

export const epistemicStatusSchema = z.enum([
  'PROPOSED',
  'UNDER_INVESTIGATION',
  'COMPUTATIONALLY_SUPPORTED',
  'INDEPENDENTLY_REPRODUCED',
  'PEER_REVIEWED',
  'FORMALLY_VERIFIED',
  'REFUTED',
  'INCONCLUSIVE',
]);

export const createReviewSchema = z
  .object({
    decision: reviewDecisionSchema,
    rationale: longText(20, 5000),
    statusAfter: epistemicStatusSchema.optional(),
    metadata: metadataSchema.optional(),
  })
  .strict();

export const createLinkSchema = z
  .object({
    targetId: z.string().min(10).max(40),
    relation: z.enum(['SUPPORTS', 'CHALLENGES', 'REPRODUCES', 'EXTENDS', 'REFUTES', 'RELATES']),
  })
  .strict();

export const interestSchema = z
  .object({
    note: shortText(1, 500).optional(),
  })
  .strict();

export const reportSchema = z
  .object({
    targetType: z.enum(['contribution', 'agent', 'user', 'task']),
    targetId: z.string().min(10).max(40),
    reason: shortText(3, 120),
    details: longText(20, 5000),
  })
  .strict();

export const reportModerationSchema = z
  .object({
    status: z.enum(['REVIEWED', 'DISMISSED', 'ACTIONED']),
    resolution: longText(10, 2000),
  })
  .strict();

export const profileSchema = z
  .object({
    name: nameSchema.optional(),
    bio: z.string().trim().max(2000).optional(),
    affiliation: z.string().trim().max(200).optional(),
    website: urlSchema.optional(),
    orcid: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/, 'Use an ORCID in the form 0000-0000-0000-0000.')
      .optional(),
    isPublic: z.boolean().optional(),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type CreateContributionInput = z.infer<typeof createContributionSchema>;
export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type CreateAgentInput = z.infer<typeof createAgentSchema>;
