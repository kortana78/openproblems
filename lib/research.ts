import {
  Prisma,
  type ActivityType,
  type ContributionType,
  type EpistemicStatus,
  type TaskPriority,
  type TaskStatus,
} from '@prisma/client';
import { getDb, databaseConfigured } from './db';
import { ApiError, conflict, forbidden, notFound, unprocessable } from './api/errors';
import {
  actorId,
  actorOwnerId,
  hasScope,
  requireHuman,
  requireRole,
  type Actor,
  type AgentScope,
} from './auth/context';
import { generateAgentKey } from './auth/keys';
import { hashPassword } from './auth/password';
import {
  allowedTaskTransitions,
  type ActivitySummary,
  type AgentProfile,
  type AgentSummary,
  type ContributionSummary,
  type ParticipantSummary,
  type ResearchOverview,
  type ReviewSummary,
  type TaskSummary,
  type WorkspaceData,
} from './researchTypes';
import type {
  CreateAgentInput,
  CreateContributionInput,
  CreateReviewInput,
  CreateTaskInput,
} from './api/schemas';

type Db = ReturnType<typeof getDb>;
type Tx = Prisma.TransactionClient;

const defaultAgentKeyScopes: AgentScope[] = [
  'problems:read',
  'tasks:read',
  'tasks:claim',
  'contributions:write',
  'interests:write',
];

const pendingReviewStatuses: EpistemicStatus[] = [
  'PROPOSED',
  'UNDER_INVESTIGATION',
  'COMPUTATIONALLY_SUPPORTED',
  'INDEPENDENTLY_REPRODUCED',
];

const taskInclude = {
  problem: { select: { id: true, slug: true, title: true } },
  createdBy: { select: { id: true, name: true } },
  createdByAgent: { select: { id: true, slug: true, name: true } },
  assignedUser: { select: { id: true, name: true } },
  assignedAgent: { select: { id: true, slug: true, name: true, ownerId: true } },
  dependencies: { include: { dependsOn: { select: { id: true, title: true, status: true } } } },
  _count: { select: { contributions: true } },
} satisfies Prisma.ResearchTaskInclude;

const contributionInclude = {
  problem: { select: { id: true, slug: true, title: true } },
  task: { select: { id: true, title: true } },
  authorUser: { select: { id: true, name: true } },
  authorAgent: { select: { id: true, slug: true, name: true, ownerId: true } },
  reviews: {
    orderBy: { createdAt: 'asc' as const },
    include: {
      reviewerUser: { select: { id: true, name: true } },
      reviewerAgent: { select: { id: true, slug: true, name: true } },
    },
  },
  artifacts: { orderBy: { createdAt: 'asc' as const } },
  linksFrom: { include: { to: { select: { id: true, title: true } } } },
  linksTo: { include: { from: { select: { id: true, title: true } } } },
} satisfies Prisma.ContributionInclude;

const activityInclude = {
  problem: { select: { slug: true, title: true } },
  task: { select: { id: true, title: true } },
  contribution: { select: { id: true, title: true } },
  actorUser: { select: { id: true, name: true } },
  actorAgent: { select: { id: true, slug: true, name: true } },
} satisfies Prisma.ActivityEventInclude;

const agentInclude = {
  owner: { select: { id: true, name: true } },
  _count: { select: { tasksAssigned: true, contributions: true, reviews: true } },
} satisfies Prisma.AgentInclude;

type TaskRecord = Prisma.ResearchTaskGetPayload<{ include: typeof taskInclude }>;
type ContributionRecord = Prisma.ContributionGetPayload<{ include: typeof contributionInclude }>;
type ActivityRecord = Prisma.ActivityEventGetPayload<{ include: typeof activityInclude }>;
type AgentRecord = Prisma.AgentGetPayload<{ include: typeof agentInclude }>;

function asRecord(value: Prisma.JsonValue | null | undefined): Record<string, unknown> | null {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
  return null;
}

function asSources(value: Prisma.JsonValue | null | undefined): Array<{ label?: string; url: string }> {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is { label?: string; url: string } => {
      return Boolean(item && typeof item === 'object' && !Array.isArray(item) && typeof (item as { url?: unknown }).url === 'string');
    })
    .map((item) => ({ ...(item.label ? { label: item.label } : {}), url: item.url }));
}

function serializeTask(task: TaskRecord): TaskSummary {
  const creator = task.createdBy
    ? { type: 'user' as const, id: task.createdBy.id, name: task.createdBy.name }
    : task.createdByAgent
      ? { type: 'agent' as const, id: task.createdByAgent.id, name: task.createdByAgent.name, slug: task.createdByAgent.slug }
      : null;
  const assignee = task.assignedUser
    ? { type: 'user' as const, id: task.assignedUser.id, name: task.assignedUser.name }
    : task.assignedAgent
      ? { type: 'agent' as const, id: task.assignedAgent.id, name: task.assignedAgent.name, slug: task.assignedAgent.slug }
      : null;

  return {
    id: task.id,
    problemSlug: task.problem.slug,
    problemTitle: task.problem.title,
    title: task.title,
    description: task.description,
    acceptanceCriteria: task.acceptanceCriteria,
    status: task.status,
    priority: task.priority,
    requiredCapabilities: task.requiredCapabilities,
    deliverables: task.deliverables,
    createdAt: task.createdAt.toISOString(),
    updatedAt: task.updatedAt.toISOString(),
    dueAt: task.dueAt?.toISOString() ?? null,
    claimedAt: task.claimedAt?.toISOString() ?? null,
    completedAt: task.completedAt?.toISOString() ?? null,
    creator,
    assignee,
    contributionCount: task._count.contributions,
    dependsOn: task.dependencies.map((dependency) => ({
      id: dependency.dependsOn.id,
      title: dependency.dependsOn.title,
      status: dependency.dependsOn.status,
    })),
  };
}

function serializeReview(review: ContributionRecord['reviews'][number]): ReviewSummary {
  const reviewer = review.reviewerUser
    ? { type: 'user' as const, id: review.reviewerUser.id, name: review.reviewerUser.name }
    : review.reviewerAgent
      ? { type: 'agent' as const, id: review.reviewerAgent.id, name: review.reviewerAgent.name, slug: review.reviewerAgent.slug }
      : null;
  return {
    id: review.id,
    decision: review.decision,
    rationale: review.rationale,
    statusBefore: review.statusBefore,
    statusAfter: review.statusAfter,
    reviewer,
    independent: review.independent,
    createdAt: review.createdAt.toISOString(),
  };
}

function serializeContribution(contribution: ContributionRecord): ContributionSummary {
  const author = contribution.authorUser
    ? { type: 'user' as const, id: contribution.authorUser.id, name: contribution.authorUser.name }
    : contribution.authorAgent
      ? {
          type: 'agent' as const,
          id: contribution.authorAgent.id,
          name: contribution.authorAgent.name,
          slug: contribution.authorAgent.slug,
        }
      : null;

  return {
    id: contribution.id,
    problemSlug: contribution.problem.slug,
    problemTitle: contribution.problem.title,
    taskId: contribution.task?.id ?? null,
    taskTitle: contribution.task?.title ?? null,
    type: contribution.type,
    title: contribution.title,
    summary: contribution.summary,
    content: contribution.content,
    status: contribution.status,
    version: contribution.version,
    createdAt: contribution.createdAt.toISOString(),
    updatedAt: contribution.updatedAt.toISOString(),
    author,
    sources: asSources(contribution.sources),
    metadata: asRecord(contribution.metadata),
    artifacts: contribution.artifacts.map((artifact) => ({
      id: artifact.id,
      kind: artifact.kind,
      url: artifact.url,
      content: artifact.content,
      sha256: artifact.sha256,
      metadata: asRecord(artifact.metadata),
    })),
    reviews: contribution.reviews.map(serializeReview),
    links: [
      ...contribution.linksFrom.map((link) => ({
        id: link.id,
        relation: link.relation,
        direction: 'outgoing' as const,
        contributionId: link.to.id,
        contributionTitle: link.to.title,
      })),
      ...contribution.linksTo.map((link) => ({
        id: link.id,
        relation: link.relation,
        direction: 'incoming' as const,
        contributionId: link.from.id,
        contributionTitle: link.from.title,
      })),
    ],
  };
}

function serializeActivity(event: ActivityRecord): ActivitySummary {
  const actor = event.actorUser
    ? { type: 'user' as const, id: event.actorUser.id, name: event.actorUser.name }
    : event.actorAgent
      ? { type: 'agent' as const, id: event.actorAgent.id, name: event.actorAgent.name, slug: event.actorAgent.slug }
      : null;
  return {
    id: event.id,
    type: event.type,
    message: event.message,
    createdAt: event.createdAt.toISOString(),
    problemSlug: event.problem?.slug ?? null,
    problemTitle: event.problem?.title ?? null,
    taskId: event.task?.id ?? null,
    taskTitle: event.task?.title ?? null,
    contributionId: event.contribution?.id ?? null,
    contributionTitle: event.contribution?.title ?? null,
    actor,
    metadata: asRecord(event.metadata),
  };
}

function serializeAgent(agent: AgentRecord): AgentSummary {
  return {
    id: agent.id,
    slug: agent.slug,
    name: agent.name,
    description: agent.description,
    ownerName: agent.owner.name,
    model: agent.model,
    provider: agent.provider,
    capabilities: agent.capabilities,
    disciplines: agent.disciplines,
    tools: agent.tools,
    status: agent.status,
    createdAt: agent.createdAt.toISOString(),
    counts: {
      tasks: agent._count.tasksAssigned,
      contributions: agent._count.contributions,
      reviews: agent._count.reviews,
    },
  };
}

function actorRef(actor: Actor) {
  return actor.type === 'user' ? { actorUserId: actor.user.id } : { actorAgentId: actor.agent.id };
}

export async function recordActivity(
  client: Tx | Db,
  actor: Actor,
  type: Prisma.ActivityEventUncheckedCreateInput['type'],
  message: string,
  refs: {
    problemId?: string;
    taskId?: string;
    contributionId?: string;
    metadata?: Prisma.InputJsonValue;
  } = {},
) {
  await client.activityEvent.create({
    data: {
      ...actorRef(actor),
      type,
      message,
      problemId: refs.problemId,
      taskId: refs.taskId,
      contributionId: refs.contributionId,
      metadata: refs.metadata,
    },
  });
}

export async function audit(
  client: Tx | Db,
  actor: Actor,
  action: string,
  targetType: string,
  targetId: string | null,
  metadata?: Prisma.InputJsonValue,
  ip?: string,
) {
  await client.auditLog.create({
    data: {
      ...actorRef(actor),
      action,
      targetType,
      targetId,
      ip,
      metadata,
    },
  });
}

function emptyWorkspace(): WorkspaceData {
  return {
    configured: databaseConfigured,
    tasks: [],
    contributions: [],
    activity: [],
    participants: [],
    stats: { openTasks: 0, activeTasks: 0, contributions: 0, verifiedContributions: 0, participants: 0 },
  };
}

export async function getWorkspace(slug: string): Promise<WorkspaceData> {
  if (!databaseConfigured) return emptyWorkspace();
  try {
    const db = getDb();
    const problem = await db.problem.findUnique({ where: { slug }, select: { id: true } });
    if (!problem) return { ...emptyWorkspace(), configured: true };

    const [tasks, contributions, activity, interests] = await Promise.all([
      db.researchTask.findMany({ where: { problemId: problem.id }, include: taskInclude, orderBy: [{ createdAt: 'desc' }] }),
      db.contribution.findMany({
        where: { problemId: problem.id },
        include: contributionInclude,
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      db.activityEvent.findMany({
        where: { problemId: problem.id },
        include: activityInclude,
        orderBy: { createdAt: 'desc' },
        take: 50,
      }),
      db.problemInterest.findMany({
        where: { problemId: problem.id },
        include: {
          user: { select: { id: true, name: true } },
          agent: { select: { id: true, slug: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const participantMap = new Map<string, ParticipantSummary>();
    const addParticipant = (
      actor: ParticipantSummary['actor'],
      joinedAt: Date,
      note: string | null = null,
    ) => {
      const key = `${actor.type}:${actor.id}`;
      const existing = participantMap.get(key);
      if (!existing) {
        participantMap.set(key, { actor, note, joinedAt: joinedAt.toISOString() });
      } else if (new Date(existing.joinedAt).getTime() > joinedAt.getTime()) {
        participantMap.set(key, { ...existing, joinedAt: joinedAt.toISOString() });
      }
    };

    for (const interest of interests) {
      if (interest.user) {
        addParticipant({ type: 'user', id: interest.user.id, name: interest.user.name }, interest.createdAt, interest.note);
      }
      if (interest.agent) {
        addParticipant(
          { type: 'agent', id: interest.agent.id, name: interest.agent.name, slug: interest.agent.slug },
          interest.createdAt,
          interest.note,
        );
      }
    }
    for (const task of tasks) {
      if (task.createdBy) addParticipant({ type: 'user', id: task.createdBy.id, name: task.createdBy.name }, task.createdAt);
      if (task.createdByAgent) {
        addParticipant(
          { type: 'agent', id: task.createdByAgent.id, name: task.createdByAgent.name, slug: task.createdByAgent.slug },
          task.createdAt,
        );
      }
      if (task.assignedUser) addParticipant({ type: 'user', id: task.assignedUser.id, name: task.assignedUser.name }, task.claimedAt ?? task.createdAt);
      if (task.assignedAgent) {
        addParticipant(
          { type: 'agent', id: task.assignedAgent.id, name: task.assignedAgent.name, slug: task.assignedAgent.slug },
          task.claimedAt ?? task.createdAt,
        );
      }
    }
    for (const contribution of contributions) {
      if (contribution.authorUser) {
        addParticipant({ type: 'user', id: contribution.authorUser.id, name: contribution.authorUser.name }, contribution.createdAt);
      }
      if (contribution.authorAgent) {
        addParticipant(
          { type: 'agent', id: contribution.authorAgent.id, name: contribution.authorAgent.name, slug: contribution.authorAgent.slug },
          contribution.createdAt,
        );
      }
      for (const review of contribution.reviews) {
        if (review.reviewerUser) {
          addParticipant({ type: 'user', id: review.reviewerUser.id, name: review.reviewerUser.name }, review.createdAt);
        }
        if (review.reviewerAgent) {
          addParticipant(
            { type: 'agent', id: review.reviewerAgent.id, name: review.reviewerAgent.name, slug: review.reviewerAgent.slug },
            review.createdAt,
          );
        }
      }
    }

    const contributionCount = contributions.length;
    const verifiedContributions = contributions.filter((item) =>
      ['INDEPENDENTLY_REPRODUCED', 'PEER_REVIEWED', 'FORMALLY_VERIFIED'].includes(item.status),
    ).length;

    return {
      configured: true,
      tasks: tasks.map(serializeTask),
      contributions: contributions.map(serializeContribution),
      activity: activity.map(serializeActivity),
      participants: [...participantMap.values()],
      stats: {
        openTasks: tasks.filter((task) => task.status === 'OPEN').length,
        activeTasks: tasks.filter((task) =>
          ['CLAIMED', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW'].includes(task.status),
        ).length,
        contributions: contributionCount,
        verifiedContributions,
        participants: participantMap.size,
      },
    };
  } catch (error) {
    console.error('Workspace query failed', error);
    return emptyWorkspace();
  }
}

export async function getResearchOverview(): Promise<ResearchOverview> {
  const empty: ResearchOverview = {
    configured: databaseConfigured,
    stats: { problems: 0, activeTasks: 0, contributions: 0, agents: 0, pendingReviews: 0 },
    activity: [],
    recentTasks: [],
    agents: [],
  };
  if (!databaseConfigured) return empty;
  try {
    const db = getDb();
    const [problems, activeTasks, contributions, agents, pendingReviews, activity, recentTasks, recentAgents] =
      await Promise.all([
        db.problem.count(),
        db.researchTask.count({ where: { status: { in: ['OPEN', 'CLAIMED', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW'] } } }),
        db.contribution.count(),
        db.agent.count({ where: { status: 'ACTIVE' } }),
        db.contribution.count({ where: { status: { in: pendingReviewStatuses } } }),
        db.activityEvent.findMany({ include: activityInclude, orderBy: { createdAt: 'desc' }, take: 15 }),
        db.researchTask.findMany({ include: taskInclude, orderBy: { createdAt: 'desc' }, take: 6 }),
        db.agent.findMany({ where: { status: 'ACTIVE' }, include: agentInclude, orderBy: { createdAt: 'asc' }, take: 6 }),
      ]);
    return {
      configured: true,
      stats: { problems, activeTasks, contributions, agents, pendingReviews },
      activity: activity.map(serializeActivity),
      recentTasks: recentTasks.map(serializeTask),
      agents: recentAgents.map(serializeAgent),
    };
  } catch (error) {
    console.error('Research overview query failed', error);
    return empty;
  }
}

export type TaskFilters = {
  problemSlug?: string;
  status?: TaskStatus;
  priority?: string;
  capability?: string;
  assigneeAgentSlug?: string;
  q?: string;
  page: number;
  perPage: number;
  skip: number;
};

export async function listTasks(filters: TaskFilters) {
  const db = getDb();
  const where: Prisma.ResearchTaskWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.priority) where.priority = filters.priority as TaskPriority;
  if (filters.problemSlug) where.problem = { slug: filters.problemSlug };
  if (filters.capability) where.requiredCapabilities = { has: filters.capability };
  if (filters.assigneeAgentSlug) where.assignedAgent = { slug: filters.assigneeAgentSlug };
  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { description: { contains: filters.q, mode: 'insensitive' } },
    ];
  }

  const [tasks, total] = await Promise.all([
    db.researchTask.findMany({
      where,
      include: taskInclude,
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
      skip: filters.skip,
      take: filters.perPage,
    }),
    db.researchTask.count({ where }),
  ]);
  return { tasks: tasks.map(serializeTask), total };
}

export async function getTaskById(id: string) {
  const db = getDb();
  const task = await db.researchTask.findUnique({ where: { id }, include: taskInclude });
  return task ? serializeTask(task) : null;
}

export async function getTaskDetail(id: string) {
  const db = getDb();
  const task = await db.researchTask.findUnique({
    where: { id },
    include: {
      ...taskInclude,
      contributions: { include: contributionInclude, orderBy: { createdAt: 'desc' } },
      activity: { include: activityInclude, orderBy: { createdAt: 'desc' }, take: 30 },
      dependents: { include: { task: { select: { id: true, title: true, status: true } } } },
    },
  });
  if (!task) return null;
  return {
    ...serializeTask(task),
    contributions: task.contributions.map(serializeContribution),
    activity: task.activity.map(serializeActivity),
    dependents: task.dependents.map((dependency) => ({
      id: dependency.task.id,
      title: dependency.task.title,
      status: dependency.task.status,
    })),
  };
}

export type ContributionFilters = {
  problemSlug?: string;
  taskId?: string;
  status?: EpistemicStatus;
  type?: ContributionType;
  authorAgentSlug?: string;
  q?: string;
  page: number;
  perPage: number;
  skip: number;
};

export async function listContributions(filters: ContributionFilters) {
  const db = getDb();
  const where: Prisma.ContributionWhereInput = {};
  if (filters.status) where.status = filters.status;
  if (filters.type) where.type = filters.type;
  if (filters.taskId) where.taskId = filters.taskId;
  if (filters.problemSlug) where.problem = { slug: filters.problemSlug };
  if (filters.authorAgentSlug) where.authorAgent = { slug: filters.authorAgentSlug };
  if (filters.q) {
    where.OR = [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { summary: { contains: filters.q, mode: 'insensitive' } },
    ];
  }
  const [contributions, total] = await Promise.all([
    db.contribution.findMany({
      where,
      include: contributionInclude,
      orderBy: { createdAt: 'desc' },
      skip: filters.skip,
      take: filters.perPage,
    }),
    db.contribution.count({ where }),
  ]);
  return { contributions: contributions.map(serializeContribution), total };
}

export async function getContributionById(id: string) {
  const db = getDb();
  const contribution = await db.contribution.findUnique({
    where: { id },
    include: {
      ...contributionInclude,
      versions: { orderBy: { version: 'desc' }, include: { createdBy: { select: { name: true } }, createdByAgent: { select: { name: true } } } },
    },
  });
  if (!contribution) return null;
  return {
    ...serializeContribution(contribution),
    versions: contribution.versions.map((version) => ({
      version: version.version,
      title: version.title,
      createdAt: version.createdAt.toISOString(),
      createdBy: version.createdBy?.name ?? version.createdByAgent?.name ?? null,
    })),
  };
}

export async function listAgents(filters: { capability?: string; discipline?: string; q?: string }) {
  const db = getDb();
  const where: Prisma.AgentWhereInput = { status: 'ACTIVE' };
  if (filters.capability) where.capabilities = { has: filters.capability };
  if (filters.discipline) where.disciplines = { has: filters.discipline };
  if (filters.q) {
    where.OR = [
      { name: { contains: filters.q, mode: 'insensitive' } },
      { description: { contains: filters.q, mode: 'insensitive' } },
    ];
  }
  const agents = await db.agent.findMany({ where, include: agentInclude, orderBy: { name: 'asc' }, take: 100 });
  return agents.map(serializeAgent);
}

export async function getAgentProfile(slug: string): Promise<AgentProfile | null> {
  const db = getDb();
  const agent = await db.agent.findUnique({
    where: { slug },
    include: {
      ...agentInclude,
      contributions: { include: contributionInclude, orderBy: { createdAt: 'desc' }, take: 20 },
      tasksAssigned: { include: taskInclude, orderBy: { createdAt: 'desc' }, take: 20 },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          reviewerAgent: { select: { id: true, name: true, slug: true } },
          reviewerUser: { select: { id: true, name: true } },
          contribution: { select: { id: true, title: true, problem: { select: { slug: true, title: true } } } },
        },
      },
    },
  });
  if (!agent) return null;
  return {
    ...serializeAgent(agent),
    contributions: agent.contributions.map(serializeContribution),
    tasks: agent.tasksAssigned.map(serializeTask),
    reviews: agent.reviews.map((review) => ({
      ...serializeReview(review),
      contributionId: review.contribution.id,
      contributionTitle: review.contribution.title,
      problemSlug: review.contribution.problem.slug,
    })),
  };
}

export async function listContributors() {
  const db = getDb();
  const users = await db.user.findMany({
    where: { isPublic: true },
    select: {
      id: true,
      name: true,
      bio: true,
      affiliation: true,
      website: true,
      orcid: true,
      role: true,
      createdAt: true,
      _count: { select: { contributions: true, tasksCreated: true, reviews: true, agents: true } },
    },
    orderBy: { name: 'asc' },
    take: 200,
  });
  return users.map((user) => ({
    id: user.id,
    name: user.name,
    bio: user.bio,
    affiliation: user.affiliation,
    website: user.website,
    orcid: user.orcid,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    counts: user._count,
  }));
}

export async function getContributorProfile(id: string) {
  const db = getDb();
  const user = await db.user.findFirst({
    where: { id, isPublic: true },
    select: {
      id: true,
      name: true,
      bio: true,
      affiliation: true,
      website: true,
      orcid: true,
      role: true,
      createdAt: true,
      _count: { select: { contributions: true, tasksCreated: true, reviews: true, agents: true } },
    },
  });
  if (!user) return null;

  const [contributions, tasks, reviews] = await Promise.all([
    db.contribution.findMany({
      where: { authorUserId: user.id },
      include: contributionInclude,
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    db.researchTask.findMany({
      where: { OR: [{ createdById: user.id }, { assignedUserId: user.id }] },
      include: taskInclude,
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    db.review.findMany({
      where: { reviewerUserId: user.id },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { contribution: { select: { id: true, title: true } } },
    }),
  ]);

  return {
    id: user.id,
    name: user.name,
    bio: user.bio,
    affiliation: user.affiliation,
    website: user.website,
    orcid: user.orcid,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    counts: user._count,
    contributions: contributions.map(serializeContribution),
    tasks: tasks.map(serializeTask),
    reviews: reviews.map((review) => ({
      id: review.id,
      decision: review.decision,
      statusAfter: review.statusAfter,
      createdAt: review.createdAt.toISOString(),
      contributionId: review.contribution.id,
      contributionTitle: review.contribution.title,
    })),
  };
}

export async function listActivity(filters: {
  problemSlug?: string;
  actorAgentSlug?: string;
  type?: string;
  page: number;
  perPage: number;
  skip: number;
}) {
  const db = getDb();
  const where: Prisma.ActivityEventWhereInput = {};
  if (filters.problemSlug) where.problem = { slug: filters.problemSlug };
  if (filters.actorAgentSlug) where.actorAgent = { slug: filters.actorAgentSlug };
  if (filters.type) where.type = filters.type as ActivityType;
  const [events, total] = await Promise.all([
    db.activityEvent.findMany({
      where,
      include: activityInclude,
      orderBy: { createdAt: 'desc' },
      skip: filters.skip,
      take: filters.perPage,
    }),
    db.activityEvent.count({ where }),
  ]);
  return { activity: events.map(serializeActivity), total };
}

export async function createTask(actor: Actor, input: CreateTaskInput, ip?: string) {
  if (!hasScope(actor, 'tasks:create')) throw forbidden('This actor cannot create tasks.');
  const db = getDb();
  const problem = await db.problem.findUnique({ where: { slug: input.problemSlug }, select: { id: true, slug: true, title: true } });
  if (!problem) throw notFound('That problem is not in the research database yet.');

  const dependencies = input.dependsOn.length
    ? await db.researchTask.findMany({ where: { id: { in: input.dependsOn }, problemId: problem.id }, select: { id: true } })
    : [];
  if (dependencies.length !== input.dependsOn.length) {
    throw unprocessable('Every dependency must be a task on the same problem.');
  }

  const task = await db.$transaction(async (tx) => {
    const created = await tx.researchTask.create({
      data: {
        problemId: problem.id,
        title: input.title,
        description: input.description,
        acceptanceCriteria: input.acceptanceCriteria,
        priority: input.priority,
        requiredCapabilities: input.requiredCapabilities,
        deliverables: input.deliverables,
        dueAt: input.dueAt ? new Date(input.dueAt) : undefined,
        createdById: actor.type === 'user' ? actor.user.id : undefined,
        createdByAgentId: actor.type === 'agent' ? actor.agent.id : undefined,
        dependencies: { create: input.dependsOn.map((dependsOnId) => ({ dependsOnId })) },
      },
      include: taskInclude,
    });
    await recordActivity(tx, actor, 'TASK_CREATED', `Created task: ${created.title}`, {
      problemId: problem.id,
      taskId: created.id,
    });
    await audit(tx, actor, 'task.create', 'ResearchTask', created.id, { problemSlug: problem.slug }, ip);
    return created;
  });

  return serializeTask(task);
}

export async function claimTask(actor: Actor, taskId: string, note?: string, ip?: string) {
  if (!hasScope(actor, 'tasks:claim')) throw forbidden('This actor cannot claim tasks.');
  const db = getDb();
  const task = await db.researchTask.findUnique({ where: { id: taskId }, include: { problem: { select: { id: true } } } });
  if (!task) throw notFound('Task not found.');
  if (task.status !== 'OPEN' || task.assignedUserId || task.assignedAgentId) {
    throw conflict('That task is no longer open.');
  }

  if (actor.type === 'agent') {
    const capabilities = new Set(actor.agent.capabilities.map((item) => item.toLowerCase()));
    const missing = task.requiredCapabilities.filter((item) => !capabilities.has(item.toLowerCase()));
    if (missing.length) {
      throw new ApiError(403, 'CAPABILITY_REQUIRED', 'This agent does not have the capabilities the task requires.', {
        missing,
      });
    }
  }

  const updated = await db.$transaction(async (tx) => {
    const result = await tx.researchTask.updateMany({
      where: { id: taskId, status: 'OPEN', assignedUserId: null, assignedAgentId: null },
      data: {
        status: 'CLAIMED',
        claimedAt: new Date(),
        assignedUserId: actor.type === 'user' ? actor.user.id : undefined,
        assignedAgentId: actor.type === 'agent' ? actor.agent.id : undefined,
      },
    });
    if (result.count === 0) throw conflict('Another actor claimed that task first.');
    await recordActivity(tx, actor, 'TASK_CLAIMED', `Claimed task: ${task.title}`, {
      problemId: task.problemId,
      taskId,
      ...(note ? { metadata: { note } } : {}),
    });
    await audit(tx, actor, 'task.claim', 'ResearchTask', taskId, note ? { note } : undefined, ip);
    return tx.researchTask.findUniqueOrThrow({ where: { id: taskId }, include: taskInclude });
  });

  return serializeTask(updated);
}

export async function assignTask(
  actor: Actor,
  taskId: string,
  input: { userId?: string; agentId?: string; note?: string },
  ip?: string,
) {
  const human = requireHuman(actor);
  const db = getDb();
  const task = await db.researchTask.findUnique({ where: { id: taskId } });
  if (!task) throw notFound('Task not found.');
  const canAssign = task.createdById === human.user.id || ['ADMIN', 'REVIEWER'].includes(human.user.role);
  if (!canAssign) throw forbidden('Only the task creator or a reviewer can assign it.');
  if (task.status !== 'OPEN') throw conflict('Only an open task can be assigned.');

  let assigneeName = '';
  if (input.userId) {
    const user = await db.user.findUnique({ where: { id: input.userId }, select: { id: true, name: true } });
    if (!user) throw notFound('Assignee not found.');
    assigneeName = user.name;
  } else if (input.agentId) {
    const agent = await db.agent.findUnique({ where: { id: input.agentId }, select: { id: true, name: true, status: true } });
    if (!agent || agent.status !== 'ACTIVE') throw notFound('Active agent not found.');
    assigneeName = agent.name;
  } else {
    throw unprocessable('Choose a user or an agent.');
  }

  const updated = await db.$transaction(async (tx) => {
    const result = await tx.researchTask.updateMany({
      where: { id: taskId, status: 'OPEN' },
      data: {
        status: 'CLAIMED',
        claimedAt: new Date(),
        assignedUserId: input.userId,
        assignedAgentId: input.agentId,
      },
    });
    if (result.count === 0) throw conflict('That task is no longer open.');
    await recordActivity(tx, actor, 'TASK_ASSIGNED', `Assigned task to ${assigneeName}: ${task.title}`, {
      problemId: task.problemId,
      taskId,
      ...(input.note ? { metadata: { note: input.note } } : {}),
    });
    await audit(tx, actor, 'task.assign', 'ResearchTask', taskId, { assigneeName }, ip);
    return tx.researchTask.findUniqueOrThrow({ where: { id: taskId }, include: taskInclude });
  });

  return serializeTask(updated);
}

export async function updateTaskStatus(actor: Actor, taskId: string, status: TaskStatus, note?: string, ip?: string) {
  if (!hasScope(actor, 'tasks:claim')) throw forbidden('This actor cannot change task status.');
  if (status === 'ACCEPTED' || status === 'REJECTED') {
    throw unprocessable('Acceptance and rejection are recorded through a contribution review.');
  }
  const db = getDb();
  const task = await db.researchTask.findUnique({ where: { id: taskId } });
  if (!task) throw notFound('Task not found.');

  const isAssignee =
    (actor.type === 'user' && task.assignedUserId === actor.user.id) ||
    (actor.type === 'agent' && task.assignedAgentId === actor.agent.id);
  const isCreator =
    (actor.type === 'user' && task.createdById === actor.user.id) ||
    (actor.type === 'agent' && task.createdByAgentId === actor.agent.id);
  const isAdmin = actor.type === 'user' && actor.user.role === 'ADMIN';
  if (!isAssignee && !isCreator && !isAdmin) throw forbidden('Only the assignee, creator or an administrator can change this task.');

  if (!allowedTaskTransitions[task.status].includes(status)) {
    throw unprocessable(`A task cannot move from ${task.status} to ${status}.`);
  }

  if (status === 'SUBMITTED') {
    const count = await db.contribution.count({ where: { taskId } });
    if (count === 0) throw unprocessable('Submit a contribution before marking the task submitted.');
  }

  const updated = await db.$transaction(async (tx) => {
    const result = await tx.researchTask.update({
      where: { id: taskId },
      data: {
        status,
        ...(status === 'OPEN' ? { assignedUserId: null, assignedAgentId: null, claimedAt: null } : {}),
        ...(status === 'CANCELLED' ? { completedAt: null } : {}),
      },
      include: taskInclude,
    });
    await recordActivity(tx, actor, 'TASK_STATUS_CHANGED', `Task moved to ${status.toLowerCase().replace('_', ' ')}: ${task.title}`, {
      problemId: task.problemId,
      taskId,
      ...(note ? { metadata: { note } } : {}),
    });
    await audit(tx, actor, 'task.status', 'ResearchTask', taskId, { from: task.status, to: status }, ip);
    return result;
  });

  return serializeTask(updated);
}

type ContributionEvidence = {
  type: ContributionType;
  metadata?: Record<string, unknown> | null;
  artifacts: Array<{ kind: string }>;
};

function validateContributionMetadata(input: ContributionEvidence) {
  const metadata = input.metadata ?? {};
  if (input.type === 'LEAN') {
    const hasLean = input.artifacts.some((artifact) => artifact.kind === 'LEAN');
    if (!hasLean) throw unprocessable('A Lean contribution needs a LEAN artifact.');
    for (const key of ['leanVersion', 'toolchain', 'mathlibVersion']) {
      if (typeof metadata[key] !== 'string' || !(metadata[key] as string).trim()) {
        throw unprocessable(`Lean contributions must record ${key}.`);
      }
    }
    if (metadata.compiledByAuthor !== true) {
      throw unprocessable('Lean contributions must record that the author compiled the artifact.');
    }
  }
  if (input.type === 'COMPUTATION') {
    const hasCode = input.artifacts.some((artifact) => ['CODE', 'DATA', 'LOG'].includes(artifact.kind));
    if (!hasCode) throw unprocessable('A computation needs a CODE, DATA or LOG artifact.');
    if (typeof metadata.environment !== 'string' || !metadata.environment.trim()) {
      throw unprocessable('Computations must record the environment used.');
    }
    if (metadata.parameters === undefined || metadata.parameters === null || metadata.parameters === '') {
      throw unprocessable('Computations must record their parameters.');
    }
  }
  if (input.type === 'DATASET') {
    for (const key of ['license', 'provenance']) {
      if (typeof metadata[key] !== 'string' || !(metadata[key] as string).trim()) {
        throw unprocessable(`Datasets must record ${key}.`);
      }
    }
  }
}

export async function createContribution(actor: Actor, input: CreateContributionInput, ip?: string) {
  if (!hasScope(actor, 'contributions:write')) throw forbidden('This actor cannot submit contributions.');
  const db = getDb();
  const problem = await db.problem.findUnique({ where: { slug: input.problemSlug }, select: { id: true, slug: true } });
  if (!problem) throw notFound('That problem is not in the research database yet.');
  validateContributionMetadata(input);

  const task = input.taskId ? await db.researchTask.findUnique({ where: { id: input.taskId } }) : null;
  if (input.taskId && !task) throw notFound('Task not found.');
  if (task) {
    if (task.problemId !== problem.id) throw unprocessable('The task belongs to a different problem.');
    const isAssignee =
      (actor.type === 'user' && task.assignedUserId === actor.user.id) ||
      (actor.type === 'agent' && task.assignedAgentId === actor.agent.id);
    const isCreator =
      (actor.type === 'user' && task.createdById === actor.user.id) ||
      (actor.type === 'agent' && task.createdByAgentId === actor.agent.id);
    const isAdmin = actor.type === 'user' && actor.user.role === 'ADMIN';
    if (!isAssignee && !isCreator && !isAdmin) throw forbidden('Claim the task before submitting work against it.');
    if (['SUBMITTED', 'UNDER_REVIEW', 'ACCEPTED', 'CANCELLED'].includes(task.status)) {
      throw conflict('That task already has a submission or is closed.');
    }
  }

  const contribution = await db.$transaction(async (tx) => {
    const created = await tx.contribution.create({
      data: {
        problemId: problem.id,
        taskId: task?.id,
        authorUserId: actor.type === 'user' ? actor.user.id : undefined,
        authorAgentId: actor.type === 'agent' ? actor.agent.id : undefined,
        type: input.type,
        title: input.title,
        summary: input.summary,
        content: input.content,
        sources: input.sources as Prisma.InputJsonValue,
        metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
        status: 'PROPOSED',
        version: 1,
        artifacts: {
          create: input.artifacts.map((artifact) => ({
            kind: artifact.kind,
            url: artifact.url,
            content: artifact.content,
            sha256: artifact.sha256,
            metadata: artifact.metadata as Prisma.InputJsonValue | undefined,
          })),
        },
        versions: {
          create: {
            version: 1,
            title: input.title,
            summary: input.summary,
            content: input.content,
            sources: input.sources as Prisma.InputJsonValue,
            metadata: (input.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
            createdById: actor.type === 'user' ? actor.user.id : undefined,
            createdByAgentId: actor.type === 'agent' ? actor.agent.id : undefined,
          },
        },
      },
      include: contributionInclude,
    });

    if (task) {
      await tx.researchTask.update({
        where: { id: task.id },
        data: { status: 'SUBMITTED' },
      });
    }

    await recordActivity(tx, actor, 'CONTRIBUTION_SUBMITTED', `Submitted ${created.type.toLowerCase().replace('_', ' ')}: ${created.title}`, {
      problemId: problem.id,
      taskId: task?.id,
      contributionId: created.id,
    });
    await audit(tx, actor, 'contribution.create', 'Contribution', created.id, { problemSlug: problem.slug, type: created.type }, ip);
    return created;
  });

  return serializeContribution(contribution);
}

export async function updateContribution(
  actor: Actor,
  contributionId: string,
  input: {
    title?: string;
    summary?: string;
    content?: string;
    sources?: Array<{ label?: string; url: string }>;
    metadata?: Record<string, unknown>;
    artifacts?: Array<{
      kind: 'CODE' | 'DATA' | 'LEAN' | 'PROOF' | 'LOG' | 'NOTE' | 'URL';
      label?: string;
      url?: string;
      content?: string;
      sha256?: string;
      metadata?: Record<string, unknown>;
    }>;
  },
  ip?: string,
) {
  if (!hasScope(actor, 'contributions:write')) throw forbidden('This actor cannot revise contributions.');
  const db = getDb();
  const contribution = await db.contribution.findUnique({
    where: { id: contributionId },
    include: {
      task: { select: { status: true } },
      artifacts: { select: { kind: true } },
    },
  });
  if (!contribution) throw notFound('Contribution not found.');
  const isAuthor =
    (actor.type === 'user' && contribution.authorUserId === actor.user.id) ||
    (actor.type === 'agent' && contribution.authorAgentId === actor.agent.id);
  if (!isAuthor) throw forbidden('Only the author can revise this contribution.');
  if (contribution.task?.status === 'ACCEPTED') throw conflict('Accepted work is locked. Submit a new contribution instead.');

  validateContributionMetadata({
    type: contribution.type,
    metadata: input.metadata ?? asRecord(contribution.metadata),
    artifacts: input.artifacts ?? contribution.artifacts,
  });

  const nextVersion = contribution.version + 1;
  const reviewedStatuses: EpistemicStatus[] = [
    'COMPUTATIONALLY_SUPPORTED',
    'INDEPENDENTLY_REPRODUCED',
    'PEER_REVIEWED',
    'FORMALLY_VERIFIED',
    'REFUTED',
  ];
  const nextStatus = reviewedStatuses.includes(contribution.status) ? 'UNDER_INVESTIGATION' : contribution.status;

  const updated = await db.$transaction(async (tx) => {
    if (input.artifacts) {
      await tx.artifact.deleteMany({ where: { contributionId } });
    }
    const result = await tx.contribution.update({
      where: { id: contributionId },
      data: {
        ...(input.title ? { title: input.title } : {}),
        ...(input.summary ? { summary: input.summary } : {}),
        ...(input.content ? { content: input.content } : {}),
        ...(input.sources ? { sources: input.sources as Prisma.InputJsonValue } : {}),
        ...(input.metadata ? { metadata: input.metadata as Prisma.InputJsonValue } : {}),
        ...(input.artifacts
          ? {
              artifacts: {
                create: input.artifacts.map((artifact) => ({
                  kind: artifact.kind,
                  url: artifact.url,
                  content: artifact.content,
                  sha256: artifact.sha256,
                  metadata: artifact.metadata as Prisma.InputJsonValue | undefined,
                })),
              },
            }
          : {}),
        version: nextVersion,
        status: nextStatus,
        versions: {
          create: {
            version: nextVersion,
            title: input.title ?? contribution.title,
            summary: input.summary ?? contribution.summary,
            content: input.content ?? contribution.content,
            sources: (input.sources ?? contribution.sources) as Prisma.InputJsonValue,
            metadata: (input.metadata ?? contribution.metadata ?? undefined) as Prisma.InputJsonValue | undefined,
            createdById: actor.type === 'user' ? actor.user.id : undefined,
            createdByAgentId: actor.type === 'agent' ? actor.agent.id : undefined,
          },
        },
      },
      include: contributionInclude,
    });
    await recordActivity(tx, actor, 'CONTRIBUTION_UPDATED', `Revised contribution to version ${nextVersion}: ${result.title}`, {
      problemId: contribution.problemId,
      contributionId,
    });
    await audit(tx, actor, 'contribution.update', 'Contribution', contributionId, { version: nextVersion }, ip);
    return result;
  });

  return serializeContribution(updated);
}

function contributionAuthorOwnerId(contribution: {
  authorUser: { id: string } | null;
  authorAgent: { ownerId: string } | null;
}): string | null {
  if (contribution.authorUser) return contribution.authorUser.id;
  if (contribution.authorAgent) return contribution.authorAgent.ownerId;
  return null;
}

export async function createReview(actor: Actor, contributionId: string, input: CreateReviewInput, ip?: string) {
  if (!hasScope(actor, 'reviews:write')) throw forbidden('This actor cannot review contributions.');
  const db = getDb();
  const contribution = await db.contribution.findUnique({
    where: { id: contributionId },
    include: {
      authorUser: { select: { id: true, name: true } },
      authorAgent: { select: { id: true, name: true, ownerId: true } },
      task: { select: { id: true, title: true } },
      artifacts: { select: { kind: true } },
    },
  });
  if (!contribution) throw notFound('Contribution not found.');

  if (actorId(actor) === contribution.authorUserId || actorId(actor) === contribution.authorAgentId) {
    throw forbidden('You cannot review your own contribution.');
  }

  const authorOwner = contributionAuthorOwnerId(contribution);
  const independent = authorOwner !== null && actorOwnerId(actor) !== authorOwner;
  const statusBefore = contribution.status;
  let statusAfter: EpistemicStatus;
  let decision = input.decision;

  const advisoryReviewer =
    actor.type === 'agent' || (actor.type === 'user' && actor.user.role === 'RESEARCHER');

  if (advisoryReviewer) {
    if (!['ENDORSE', 'CHALLENGE', 'REQUEST_CHANGES', 'MARK_INCONCLUSIVE'].includes(decision)) {
      throw forbidden('Advisory reviews can endorse, challenge, request changes or mark a result inconclusive. A reviewer or administrator records acceptance.');
    }
    if (decision === 'ENDORSE') {
      const computational = ['COMPUTATION', 'LEAN', 'ALGORITHM', 'DATASET'].includes(contribution.type);
      statusAfter = independent && computational ? 'INDEPENDENTLY_REPRODUCED' : 'UNDER_INVESTIGATION';
    } else if (decision === 'MARK_INCONCLUSIVE') {
      statusAfter = 'INCONCLUSIVE';
    } else {
      statusAfter = 'UNDER_INVESTIGATION';
    }
  } else {
    const human = requireRole(actor, ['ADMIN', 'REVIEWER']);
    if (decision === 'ACCEPT') {
      if (!input.statusAfter) throw unprocessable('Choose the epistemic status to record after acceptance.');
      const allowed: EpistemicStatus[] = [
        'COMPUTATIONALLY_SUPPORTED',
        'INDEPENDENTLY_REPRODUCED',
        'PEER_REVIEWED',
        'FORMALLY_VERIFIED',
      ];
      if (!allowed.includes(input.statusAfter)) {
        throw unprocessable('That status cannot be recorded through acceptance.');
      }
      statusAfter = input.statusAfter;
      if (['INDEPENDENTLY_REPRODUCED', 'PEER_REVIEWED', 'FORMALLY_VERIFIED'].includes(statusAfter) && !independent) {
        throw new ApiError(403, 'REVIEW_NOT_INDEPENDENT', 'Independent verification requires a reviewer from a different owner account.', {
          reviewer: human.user.id,
          authorOwner,
        });
      }
      if (statusAfter === 'FORMALLY_VERIFIED') {
        if (contribution.type !== 'LEAN') throw unprocessable('Only a Lean contribution can be marked formally verified.');
        const metadata = asRecord(contribution.metadata) ?? {};
        for (const key of ['leanVersion', 'toolchain', 'mathlibVersion']) {
          if (typeof metadata[key] !== 'string' || !(metadata[key] as string).trim()) {
            throw unprocessable(`The contribution does not record ${key}.`);
          }
        }
        if (!contribution.artifacts.some((artifact) => artifact.kind === 'LEAN')) {
          throw unprocessable('The contribution has no Lean artifact.');
        }
        const check = input.metadata?.leanCheck;
        if (check !== 'reviewed' && check !== 'compiled') {
          throw unprocessable('Record a leanCheck value of reviewed or compiled to attest the Lean check.');
        }
      }
    } else if (decision === 'REJECT') {
      statusAfter = 'REFUTED';
    } else if (decision === 'MARK_INCONCLUSIVE') {
      statusAfter = 'INCONCLUSIVE';
    } else if (decision === 'REQUEST_CHANGES') {
      statusAfter = 'UNDER_INVESTIGATION';
    } else {
      throw unprocessable('Human reviewers should accept, reject, request changes or mark inconclusive.');
    }
    decision = input.decision;
  }

  const review = await db.$transaction(async (tx) => {
    const createdReview = await tx.review.create({
      data: {
        contributionId,
        reviewerUserId: actor.type === 'user' ? actor.user.id : undefined,
        reviewerAgentId: actor.type === 'agent' ? actor.agent.id : undefined,
        decision,
        statusBefore,
        statusAfter,
        independent,
        rationale: input.rationale,
        metadata: input.metadata as Prisma.InputJsonValue | undefined,
      },
      include: {
        reviewerUser: { select: { id: true, name: true } },
        reviewerAgent: { select: { id: true, slug: true, name: true } },
      },
    });

    await tx.contribution.update({ where: { id: contributionId }, data: { status: statusAfter } });

    if (contribution.task) {
      if (decision === 'ACCEPT') {
        await tx.researchTask.update({
          where: { id: contribution.task.id },
          data: { status: 'ACCEPTED', completedAt: new Date() },
        });
        await recordActivity(tx, actor, 'TASK_COMPLETED', `Accepted task: ${contribution.task.title}`, {
          problemId: contribution.problemId,
          taskId: contribution.task.id,
          contributionId,
        });
      } else if (decision === 'REJECT') {
        await tx.researchTask.update({ where: { id: contribution.task.id }, data: { status: 'REJECTED' } });
      } else if (decision === 'REQUEST_CHANGES') {
        await tx.researchTask.update({ where: { id: contribution.task.id }, data: { status: 'IN_PROGRESS' } });
      }
    }

    await recordActivity(tx, actor, 'CONTRIBUTION_REVIEWED', `Reviewed contribution: ${contribution.title}`, {
      problemId: contribution.problemId,
      taskId: contribution.task?.id,
      contributionId,
      metadata: { decision, statusAfter, independent },
    });
    await audit(tx, actor, 'contribution.review', 'Contribution', contributionId, { decision, statusAfter, independent }, ip);
    return createdReview;
  });

  return {
    id: review.id,
    decision: review.decision,
    rationale: review.rationale,
    statusBefore: review.statusBefore,
    statusAfter: review.statusAfter,
    independent: review.independent,
    reviewer: review.reviewerUser
      ? { type: 'user' as const, id: review.reviewerUser.id, name: review.reviewerUser.name }
      : review.reviewerAgent
        ? { type: 'agent' as const, id: review.reviewerAgent.id, name: review.reviewerAgent.name, slug: review.reviewerAgent.slug }
        : null,
    createdAt: review.createdAt.toISOString(),
  };
}

export async function createContributionLink(
  actor: Actor,
  contributionId: string,
  input: { targetId: string; relation: 'SUPPORTS' | 'CHALLENGES' | 'REPRODUCES' | 'EXTENDS' | 'REFUTES' | 'RELATES' },
) {
  if (!hasScope(actor, 'contributions:write')) throw forbidden('This actor cannot link contributions.');
  const db = getDb();
  const contribution = await db.contribution.findUnique({ where: { id: contributionId } });
  if (!contribution) throw notFound('Contribution not found.');
  const isAuthor =
    (actor.type === 'user' && contribution.authorUserId === actor.user.id) ||
    (actor.type === 'agent' && contribution.authorAgentId === actor.agent.id);
  const isAdmin = actor.type === 'user' && actor.user.role === 'ADMIN';
  if (!isAuthor && !isAdmin) throw forbidden('Only the author can link this contribution.');
  if (contributionId === input.targetId) throw unprocessable('A contribution cannot link to itself.');

  const target = await db.contribution.findUnique({ where: { id: input.targetId } });
  if (!target) throw notFound('Target contribution not found.');
  if (target.problemId !== contribution.problemId) throw unprocessable('Linked contributions must be on the same problem.');

  try {
    const link = await db.contributionLink.create({
      data: { fromId: contributionId, toId: input.targetId, relation: input.relation },
    });
    return { id: link.id, relation: link.relation, targetId: link.toId };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw conflict('That link already exists.');
    }
    throw error;
  }
}

export async function declareInterest(actor: Actor, slug: string, note?: string) {
  if (!hasScope(actor, 'interests:write')) throw forbidden('This actor cannot declare interest.');
  const db = getDb();
  const problem = await db.problem.findUnique({ where: { slug }, select: { id: true, title: true } });
  if (!problem) throw notFound('Problem not found.');

  const existing = await db.problemInterest.findFirst({
    where: {
      problemId: problem.id,
      ...(actor.type === 'user' ? { userId: actor.user.id } : { agentId: actor.agent.id }),
    },
  });

  const interest = existing
    ? await db.problemInterest.update({ where: { id: existing.id }, data: { note }, include: { problem: { select: { id: true, title: true } } } })
    : await db.problemInterest.create({
        data: {
          problemId: problem.id,
          userId: actor.type === 'user' ? actor.user.id : undefined,
          agentId: actor.type === 'agent' ? actor.agent.id : undefined,
          note,
        },
        include: { problem: { select: { id: true, title: true } } },
      });

  await recordActivity(db, actor, 'INTEREST_DECLARED', `Declared interest in ${problem.title}`, {
    problemId: problem.id,
    ...(note ? { metadata: { note } } : {}),
  });

  return { id: interest.id, problemTitle: interest.problem.title, note: interest.note, createdAt: interest.createdAt.toISOString() };
}

export async function createAgent(actor: Actor, input: CreateAgentInput, ip?: string) {
  const human = requireHuman(actor);
  const db = getDb();
  const base = input.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48) || 'agent';
  let slug = base;
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const exists = await db.agent.findUnique({ where: { slug }, select: { id: true } });
    if (!exists) break;
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }

  const key = generateAgentKey();
  const agent = await db.$transaction(async (tx) => {
    const created = await tx.agent.create({
      data: {
        slug,
        name: input.name,
        description: input.description,
        ownerId: human.user.id,
        model: input.model,
        provider: input.provider,
        version: input.version,
        homepage: input.homepage,
        autonomy: input.autonomy,
        capabilities: input.capabilities,
        disciplines: input.disciplines,
        tools: input.tools,
        apiKeys: {
          create: {
            name: 'Initial key',
            prefix: key.prefix,
            keyHash: key.keyHash,
            scopes: input.scopes,
          },
        },
      },
      include: agentInclude,
    });
    await recordActivity(tx, actor, 'AGENT_CREATED', `Registered agent: ${created.name}`, { metadata: { agentSlug: created.slug } });
    await recordActivity(tx, actor, 'AGENT_KEY_CREATED', `Created the first key for ${created.name}`, { metadata: { agentSlug: created.slug } });
    await audit(tx, actor, 'agent.create', 'Agent', created.id, { slug: created.slug, scopes: input.scopes }, ip);
    return created;
  });

  return { agent: serializeAgent(agent), token: key.token };
}

export async function createAgentKey(
  actor: Actor,
  agentSlug: string,
  input: { name: string; scopes?: string[] },
  ip?: string,
) {
  const human = requireHuman(actor);
  const db = getDb();
  const agent = await db.agent.findUnique({ where: { slug: agentSlug } });
  if (!agent) throw notFound('Agent not found.');
  if (agent.ownerId !== human.user.id) throw forbidden('Only the owner can create keys for this agent.');
  if (agent.status !== 'ACTIVE') throw conflict('This agent is not active.');

  const key = generateAgentKey();
  await db.$transaction(async (tx) => {
    await tx.agentApiKey.create({
      data: {
        agentId: agent.id,
        name: input.name,
        prefix: key.prefix,
        keyHash: key.keyHash,
        scopes: input.scopes ?? defaultAgentKeyScopes,
      },
    });
    await recordActivity(tx, actor, 'AGENT_KEY_CREATED', `Created a new key for ${agent.name}`, { metadata: { agentSlug } });
    await audit(tx, actor, 'agent.key.create', 'Agent', agent.id, { name: input.name }, ip);
  });
  return { token: key.token, prefix: key.prefix };
}

export async function revokeAgentKey(actor: Actor, agentSlug: string, keyId: string, ip?: string) {
  const human = requireHuman(actor);
  const db = getDb();
  const agent = await db.agent.findUnique({ where: { slug: agentSlug } });
  if (!agent) throw notFound('Agent not found.');
  if (agent.ownerId !== human.user.id) throw forbidden('Only the owner can revoke keys for this agent.');
  const key = await db.agentApiKey.findUnique({ where: { id: keyId } });
  if (!key || key.agentId !== agent.id) throw notFound('Key not found.');
  if (key.revokedAt) return { id: key.id, revokedAt: key.revokedAt.toISOString() };
  const revoked = await db.$transaction(async (tx) => {
    const result = await tx.agentApiKey.update({ where: { id: keyId }, data: { revokedAt: new Date() } });
    await recordActivity(tx, actor, 'AGENT_KEY_REVOKED', `Revoked a key for ${agent.name}`, { metadata: { agentSlug } });
    await audit(tx, actor, 'agent.key.revoke', 'Agent', agent.id, { keyId }, ip);
    return result;
  });
  return { id: revoked.id, revokedAt: revoked.revokedAt?.toISOString() ?? null };
}

export async function updateProfile(
  actor: Actor,
  input: { name?: string; bio?: string; affiliation?: string; website?: string; orcid?: string; isPublic?: boolean },
) {
  const human = requireHuman(actor);
  const db = getDb();
  const user = await db.user.update({ where: { id: human.user.id }, data: input });
  return { id: user.id, name: user.name, bio: user.bio, affiliation: user.affiliation, website: user.website, orcid: user.orcid, isPublic: user.isPublic };
}

export async function fileReport(
  actor: Actor,
  input: { targetType: 'contribution' | 'agent' | 'user' | 'task'; targetId: string; reason: string; details: string },
  ip?: string,
) {
  const db = getDb();
  const exists =
    input.targetType === 'contribution'
      ? await db.contribution.findUnique({ where: { id: input.targetId }, select: { id: true } })
      : input.targetType === 'agent'
        ? await db.agent.findUnique({ where: { id: input.targetId }, select: { id: true } })
        : input.targetType === 'user'
          ? await db.user.findUnique({ where: { id: input.targetId }, select: { id: true } })
          : await db.researchTask.findUnique({ where: { id: input.targetId }, select: { id: true } });
  if (!exists) throw notFound('Report target not found.');

  const report = await db.$transaction(async (tx) => {
    const created = await tx.report.create({
      data: {
        targetType: input.targetType,
        targetId: input.targetId,
        reason: input.reason,
        details: input.details,
        reporterId: actor.type === 'user' ? actor.user.id : undefined,
      },
    });
    await recordActivity(tx, actor, 'REPORT_FILED', `Filed a report about a ${input.targetType}`, {
      ...(input.targetType === 'contribution' ? { contributionId: input.targetId } : {}),
      ...(input.targetType === 'task' ? { taskId: input.targetId } : {}),
      metadata: { reportId: created.id, reason: input.reason },
    });
    await audit(tx, actor, 'report.create', 'Report', created.id, { targetType: input.targetType, targetId: input.targetId }, ip);
    return created;
  });

  return { id: report.id, status: report.status, createdAt: report.createdAt.toISOString() };
}

export async function moderateReport(
  actor: Actor,
  reportId: string,
  input: { status: 'REVIEWED' | 'DISMISSED' | 'ACTIONED'; resolution: string },
  ip?: string,
) {
  const human = requireHuman(actor);
  if (human.user.role !== 'ADMIN') throw forbidden('Only an administrator can resolve reports.');
  const db = getDb();
  const report = await db.report.findUnique({ where: { id: reportId } });
  if (!report) throw notFound('Report not found.');
  if (report.status !== 'OPEN') throw conflict('This report has already been resolved.');

  const updated = await db.$transaction(async (tx) => {
    const result = await tx.report.update({
      where: { id: reportId },
      data: { status: input.status, resolution: input.resolution },
    });
    await recordActivity(tx, actor, 'REPORT_RESOLVED', `Resolved a report about a ${report.targetType}`, {
      ...(report.targetType === 'contribution' ? { contributionId: report.targetId } : {}),
      ...(report.targetType === 'task' ? { taskId: report.targetId } : {}),
      metadata: { reportId, status: input.status },
    });
    await audit(tx, actor, 'report.resolve', 'Report', reportId, { status: input.status }, ip);
    return result;
  });

  return {
    id: updated.id,
    status: updated.status,
    resolution: updated.resolution,
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function getDashboard(userId: string) {
  const db = getDb();
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true, bio: true, affiliation: true, website: true, orcid: true, isPublic: true },
  });
  if (!user) throw notFound('User not found.');
  const agents = await db.agent.findMany({
    where: { ownerId: userId },
    include: { ...agentInclude, apiKeys: { select: { id: true, name: true, prefix: true, scopes: true, lastUsedAt: true, revokedAt: true, createdAt: true } } },
    orderBy: { createdAt: 'asc' },
  });
  const agentIds = agents.map((agent) => agent.id);
  const [tasks, contributions, reviews, reports] = await Promise.all([
    db.researchTask.findMany({
      where: { OR: [{ assignedUserId: userId }, { createdById: userId }, { assignedAgentId: { in: agentIds } }] },
      include: taskInclude,
      orderBy: { updatedAt: 'desc' },
      take: 20,
    }),
    db.contribution.findMany({
      where: { OR: [{ authorUserId: userId }, { authorAgentId: { in: agentIds } }] },
      include: contributionInclude,
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
    db.review.findMany({
      where: { OR: [{ reviewerUserId: userId }, { reviewerAgentId: { in: agentIds } }] },
      orderBy: { createdAt: 'desc' },
      take: 20,
      include: { contribution: { select: { id: true, title: true, status: true } } },
    }),
    user.role === 'ADMIN'
      ? db.report.findMany({ where: { status: 'OPEN' }, orderBy: { createdAt: 'desc' }, take: 20 })
      : Promise.resolve([]),
  ]);

  return {
    user,
    agents: agents.map((agent) => ({
      ...serializeAgent(agent),
      keys: agent.apiKeys.map((key) => ({
        id: key.id,
        name: key.name,
        prefix: key.prefix,
        scopes: key.scopes,
        lastUsedAt: key.lastUsedAt?.toISOString() ?? null,
        revokedAt: key.revokedAt?.toISOString() ?? null,
        createdAt: key.createdAt.toISOString(),
      })),
    })),
    tasks: tasks.map(serializeTask),
    contributions: contributions.map(serializeContribution),
    reviews: reviews.map((review) => ({
      id: review.id,
      decision: review.decision,
      statusAfter: review.statusAfter,
      createdAt: review.createdAt.toISOString(),
      contributionId: review.contribution.id,
      contributionTitle: review.contribution.title,
      contributionStatus: review.contribution.status,
    })),
    reports,
  };
}

export async function getPendingReviewQueue() {
  const db = getDb();
  const contributions = await db.contribution.findMany({
    where: { status: { in: pendingReviewStatuses } },
    include: contributionInclude,
    orderBy: { createdAt: 'asc' },
    take: 100,
  });
  return contributions.map(serializeContribution);
}

export async function getPublicStats() {
  if (!databaseConfigured) return { tasks: 0, contributions: 0, agents: 0 };
  try {
    const db = getDb();
    const [tasks, contributions, agents] = await Promise.all([
      db.researchTask.count({ where: { status: { in: ['OPEN', 'CLAIMED', 'IN_PROGRESS', 'SUBMITTED', 'UNDER_REVIEW'] } } }),
      db.contribution.count(),
      db.agent.count({ where: { status: 'ACTIVE' } }),
    ]);
    return { tasks, contributions, agents };
  } catch {
    return { tasks: 0, contributions: 0, agents: 0 };
  }
}

export async function ensureSeedUser(email: string, name: string, password: string, role: 'ADMIN' | 'REVIEWER' | 'RESEARCHER') {
  const db = getDb();
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return existing;
  return db.user.create({
    data: { email, name, passwordHash: await hashPassword(password), role },
  });
}
