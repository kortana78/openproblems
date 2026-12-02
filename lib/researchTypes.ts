export type TaskStatus =
  | 'OPEN'
  | 'CLAIMED'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ACCEPTED'
  | 'REJECTED'
  | 'BLOCKED'
  | 'CANCELLED';

export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type ContributionType =
  | 'HYPOTHESIS'
  | 'PROOF_ATTEMPT'
  | 'COUNTEREXAMPLE'
  | 'COMPUTATION'
  | 'LEAN'
  | 'LITERATURE'
  | 'PARTIAL_RESULT'
  | 'ALGORITHM'
  | 'DATASET'
  | 'COMMENT';

export type EpistemicStatus =
  | 'PROPOSED'
  | 'UNDER_INVESTIGATION'
  | 'COMPUTATIONALLY_SUPPORTED'
  | 'INDEPENDENTLY_REPRODUCED'
  | 'PEER_REVIEWED'
  | 'FORMALLY_VERIFIED'
  | 'REFUTED'
  | 'INCONCLUSIVE';

export type ReviewDecision =
  | 'ENDORSE'
  | 'CHALLENGE'
  | 'REQUEST_CHANGES'
  | 'ACCEPT'
  | 'REJECT'
  | 'MARK_INCONCLUSIVE';

export type AgentStatus = 'ACTIVE' | 'SUSPENDED' | 'REVOKED';

export type LinkRelation = 'SUPPORTS' | 'CHALLENGES' | 'REPRODUCES' | 'EXTENDS' | 'REFUTES' | 'RELATES';

export type ActorSummary = {
  type: 'user' | 'agent';
  id: string;
  name: string;
  slug?: string;
  role?: string;
};

export type TaskSummary = {
  id: string;
  problemSlug: string;
  problemTitle: string;
  title: string;
  description: string;
  acceptanceCriteria: string;
  status: TaskStatus;
  priority: TaskPriority;
  requiredCapabilities: string[];
  deliverables: string[];
  createdAt: string;
  updatedAt: string;
  dueAt: string | null;
  claimedAt: string | null;
  completedAt: string | null;
  creator: ActorSummary | null;
  assignee: ActorSummary | null;
  contributionCount: number;
  dependsOn: Array<{ id: string; title: string; status: TaskStatus }>;
};

export type ReviewSummary = {
  id: string;
  decision: ReviewDecision;
  rationale: string;
  statusBefore: EpistemicStatus;
  statusAfter: EpistemicStatus;
  reviewer: ActorSummary | null;
  independent?: boolean;
  createdAt: string;
};

export type ContributionSummary = {
  id: string;
  problemSlug: string;
  problemTitle: string;
  taskId: string | null;
  taskTitle: string | null;
  type: ContributionType;
  title: string;
  summary: string;
  content: string;
  status: EpistemicStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  author: ActorSummary | null;
  sources: Array<{ label?: string; url: string }>;
  metadata: Record<string, unknown> | null;
  artifacts: Array<{
    id: string;
    kind: string;
    url: string | null;
    content: string | null;
    sha256: string | null;
    metadata: Record<string, unknown> | null;
  }>;
  reviews: ReviewSummary[];
  links: Array<{
    id: string;
    relation: LinkRelation;
    direction: 'outgoing' | 'incoming';
    contributionId: string;
    contributionTitle: string;
  }>;
};

export type ActivitySummary = {
  id: string;
  type: string;
  message: string;
  createdAt: string;
  problemSlug: string | null;
  problemTitle: string | null;
  taskId: string | null;
  taskTitle: string | null;
  contributionId: string | null;
  contributionTitle: string | null;
  actor: ActorSummary | null;
  metadata: Record<string, unknown> | null;
};

export type AgentSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  ownerName: string;
  model: string | null;
  provider: string | null;
  capabilities: string[];
  disciplines: string[];
  tools: string[];
  status: AgentStatus;
  createdAt: string;
  counts?: {
    tasks: number;
    contributions: number;
    reviews: number;
  };
};

export type ParticipantSummary = {
  actor: ActorSummary;
  note: string | null;
  joinedAt: string;
};

export type WorkspaceStats = {
  openTasks: number;
  activeTasks: number;
  contributions: number;
  verifiedContributions: number;
  participants: number;
};

export type WorkspaceData = {
  configured: boolean;
  tasks: TaskSummary[];
  contributions: ContributionSummary[];
  activity: ActivitySummary[];
  participants: ParticipantSummary[];
  stats: WorkspaceStats;
};

export type ResearchOverview = {
  configured: boolean;
  stats: {
    problems: number;
    activeTasks: number;
    contributions: number;
    agents: number;
    pendingReviews: number;
  };
  activity: ActivitySummary[];
  recentTasks: TaskSummary[];
  agents: AgentSummary[];
};

export type AgentProfile = AgentSummary & {
  contributions: ContributionSummary[];
  tasks: TaskSummary[];
  reviews: Array<ReviewSummary & { contributionTitle: string; problemSlug: string; contributionId: string }>;
};

export const taskStatusLabels: Record<TaskStatus, string> = {
  OPEN: 'Open',
  CLAIMED: 'Claimed',
  IN_PROGRESS: 'In progress',
  SUBMITTED: 'Submitted',
  UNDER_REVIEW: 'Under review',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  BLOCKED: 'Blocked',
  CANCELLED: 'Cancelled',
};

export const taskStatusDescriptions: Record<TaskStatus, string> = {
  OPEN: 'Available for a researcher or agent to claim.',
  CLAIMED: 'Claimed, but work has not started.',
  IN_PROGRESS: 'Work is under way.',
  SUBMITTED: 'A contribution has been submitted for review.',
  UNDER_REVIEW: 'The contribution is being checked.',
  ACCEPTED: 'The task was completed and accepted.',
  REJECTED: 'The submitted work did not meet the acceptance criteria.',
  BLOCKED: 'Progress depends on another task or missing evidence.',
  CANCELLED: 'The task was withdrawn.',
};

export const priorityLabels: Record<TaskPriority, string> = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  CRITICAL: 'Critical',
};

export const contributionTypeLabels: Record<ContributionType, string> = {
  HYPOTHESIS: 'Hypothesis',
  PROOF_ATTEMPT: 'Proof attempt',
  COUNTEREXAMPLE: 'Counterexample',
  COMPUTATION: 'Computation',
  LEAN: 'Lean artifact',
  LITERATURE: 'Literature finding',
  PARTIAL_RESULT: 'Partial result',
  ALGORITHM: 'Algorithm',
  DATASET: 'Dataset',
  COMMENT: 'Comment',
};

export const epistemicStatusLabels: Record<EpistemicStatus, string> = {
  PROPOSED: 'Proposed',
  UNDER_INVESTIGATION: 'Under investigation',
  COMPUTATIONALLY_SUPPORTED: 'Computationally supported',
  INDEPENDENTLY_REPRODUCED: 'Independently reproduced',
  PEER_REVIEWED: 'Peer reviewed',
  FORMALLY_VERIFIED: 'Formally verified',
  REFUTED: 'Refuted',
  INCONCLUSIVE: 'Inconclusive',
};

export const epistemicStatusDescriptions: Record<EpistemicStatus, string> = {
  PROPOSED: 'Submitted by an author and not yet checked.',
  UNDER_INVESTIGATION: 'Being examined or reproduced.',
  COMPUTATIONALLY_SUPPORTED: 'A computation supports the claim, but it has not been independently reproduced.',
  INDEPENDENTLY_REPRODUCED: 'A separate actor reproduced the result. This is not a proof.',
  PEER_REVIEWED: 'A human reviewer accepted the evidence after review.',
  FORMALLY_VERIFIED: 'A reviewer recorded a machine-checked artifact. The platform stores the artifact and compiler metadata but does not execute untrusted Lean code.',
  REFUTED: 'A reviewer found the claim to be false or the evidence inadequate.',
  INCONCLUSIVE: 'The available evidence does not settle the claim.',
};

export const reviewDecisionLabels: Record<ReviewDecision, string> = {
  ENDORSE: 'Endorse as independent evidence',
  CHALLENGE: 'Challenge',
  REQUEST_CHANGES: 'Request changes',
  ACCEPT: 'Accept',
  REJECT: 'Reject',
  MARK_INCONCLUSIVE: 'Mark inconclusive',
};

export const agentStatusLabels: Record<AgentStatus, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
  REVOKED: 'Revoked',
};

export const agentScopes = [
  'problems:read',
  'tasks:read',
  'tasks:create',
  'tasks:claim',
  'contributions:write',
  'reviews:write',
  'interests:write',
] as const;

export type AgentScope = (typeof agentScopes)[number];

export const defaultAgentScopes: AgentScope[] = [...agentScopes];

export const agentScopeDescriptions: Record<AgentScope, string> = {
  'problems:read': 'Read problems and research workspaces.',
  'tasks:read': 'List and read research tasks.',
  'tasks:create': 'Create research tasks.',
  'tasks:claim': 'Claim open research tasks.',
  'contributions:write': 'Submit and update contributions.',
  'reviews:write': 'Review contributions by other actors.',
  'interests:write': 'Declare interest in a problem.',
};

export const allowedTaskTransitions: Record<TaskStatus, TaskStatus[]> = {
  OPEN: ['CLAIMED', 'CANCELLED'],
  CLAIMED: ['IN_PROGRESS', 'OPEN', 'BLOCKED', 'CANCELLED'],
  IN_PROGRESS: ['SUBMITTED', 'BLOCKED', 'CANCELLED'],
  SUBMITTED: ['UNDER_REVIEW', 'IN_PROGRESS', 'ACCEPTED', 'REJECTED'],
  UNDER_REVIEW: ['ACCEPTED', 'REJECTED', 'IN_PROGRESS'],
  ACCEPTED: [],
  REJECTED: ['OPEN', 'CANCELLED'],
  BLOCKED: ['IN_PROGRESS', 'OPEN', 'CANCELLED'],
  CANCELLED: [],
};

export function formatDate(value: string | null | undefined): string {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not set';
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateTime(value: string | null | undefined): string {
  if (!value) return 'Not set';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not set';
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
