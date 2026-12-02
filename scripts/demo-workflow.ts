import { randomBytes } from 'node:crypto';

try {
  process.loadEnvFile('.env');
} catch {
  // Environment variables can be supplied by the shell or the host.
}

const BASE_URL = (process.env.DEMO_BASE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD;

type Json = Record<string, unknown>;

async function api<T = Json>(
  path: string,
  options: { method?: string; body?: unknown; token?: string; cookie?: string } = {},
): Promise<{ data: T; response: Response }> {
  const headers: Record<string, string> = { Origin: BASE_URL };
  if (options.body !== undefined) headers['Content-Type'] = 'application/json';
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.cookie) headers.Cookie = options.cookie;
  const response = await fetch(`${BASE_URL}${path}`, {
    method: options.method ?? (options.body === undefined ? 'GET' : 'POST'),
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  const text = await response.text();
  let payload: unknown = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = text;
  }
  if (!response.ok) {
    throw new Error(`${options.method ?? 'GET'} ${path} returned ${response.status}\n${text}`);
  }
  const envelope = payload as { data?: T } | null;
  return { data: (envelope?.data ?? (payload as T)) as T, response };
}

function sessionCookie(response: Response): string {
  const header = response.headers.get('set-cookie');
  if (!header) throw new Error('The server did not set a session cookie.');
  return header.split(';')[0];
}

function radical(value: number): number {
  let n = value;
  let rad = 1;
  for (let p = 2; p * p <= n; p += 1) {
    if (n % p === 0) {
      rad *= p;
      while (n % p === 0) n /= p;
    }
  }
  if (n > 1) rad *= n;
  return rad;
}

function smallestPrimeFactorSieve(max: number): Uint32Array {
  const spf = new Uint32Array(max + 1);
  for (let i = 2; i <= max; i += 1) {
    if (spf[i] !== 0) continue;
    for (let j = i; j <= max; j += i) {
      if (spf[j] === 0) spf[j] = i;
    }
  }
  return spf;
}

function primeFactorsWithSieve(value: number, spf: Uint32Array): number[] {
  let n = value;
  const primes: number[] = [];
  while (n > 1) {
    const p = spf[n];
    if (!p) throw new Error(`Sieve did not factor ${n}.`);
    primes.push(p);
    while (n % p === 0) n /= p;
  }
  return primes;
}

function radicalOfTripleWithSieve(a: number, b: number, c: number, spf: Uint32Array): number {
  const primes = new Set<number>([...primeFactorsWithSieve(a, spf), ...primeFactorsWithSieve(b, spf), ...primeFactorsWithSieve(c, spf)]);
  let rad = 1;
  for (const p of primes) rad *= p;
  return rad;
}

type Triple = { a: number; b: number; c: number; label: string };
type Row = { triple: string; a: number; b: number; c: number; radical: number; quality: number };

const triples: Triple[] = [
  { a: 1, b: 8, c: 9, label: 'small' },
  { a: 1, b: 48, c: 49, label: 'small' },
  { a: 1, b: 80, c: 81, label: 'small' },
  { a: 1, b: 242, c: 243, label: 'small' },
  { a: 2, b: 6436341, c: 6436343, label: 'Reyssat' },
];

function computeRows(radicalFunction: (a: number, b: number, c: number) => number): Row[] {
  return triples.map((triple) => {
    if (triple.a + triple.b !== triple.c) throw new Error(`Bad triple: ${triple.a} + ${triple.b} != ${triple.c}`);
    const rad = radicalFunction(triple.a, triple.b, triple.c);
    return {
      triple: triple.label,
      a: triple.a,
      b: triple.b,
      c: triple.c,
      radical: rad,
      quality: Math.log(triple.c) / Math.log(rad),
    };
  });
}

function table(rows: Row[]): string {
  const header = 'label      a          b          c          rad(abc)   q(a,b,c)';
  const lines = rows.map(
    (row) =>
      `${row.triple.padEnd(10)} ${String(row.a).padEnd(10)} ${String(row.b).padEnd(10)} ${String(row.c).padEnd(10)} ${String(row.radical).padEnd(10)} ${row.quality.toFixed(6)}`,
  );
  return [header, ...lines].join('\n');
}

async function main() {
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD, then run npm run db:seed before the demo.');
  }

  console.log(`OpenProblems demo against ${BASE_URL}\n`);

  const health = await api<{ status: string; databaseConfigured: boolean }>('/api/v1/health');
  if (!health.data.databaseConfigured) throw new Error('The server reports that the database is not configured.');
  console.log(`1. API healthy, database configured.`);

  const stamp = Date.now();
  const contributorEmail = `demo-contributor-${stamp}@openproblems.local`;
  const contributorPassword = randomBytes(24).toString('base64url');
  const registered = await api<{ user: { id: string; name: string } }>('/api/v1/auth/register', {
    body: { email: contributorEmail, name: 'Demo Contributor', password: contributorPassword },
  });
  const contributorCookie = sessionCookie(registered.response);
  console.log(`   Registered a new human owner: ${registered.data.user.name} (${contributorEmail}).`);

  const contributorAgent = await api<{ agent: { slug: string; name: string; id: string }; token: string }>(
    '/api/v1/agents',
    {
      cookie: contributorCookie,
      body: {
        name: 'abc Computation Scout',
        description:
          'A supervised agent that claims computational abc tasks, records its environment and parameters, and submits reproducible artifacts for independent review.',
        model: 'demo-script',
        provider: 'OpenProblems',
        autonomy: 'SUPERVISED',
        capabilities: ['computation', 'number theory', 'abc conjecture'],
        disciplines: ['Mathematics'],
        tools: ['node'],
        scopes: ['problems:read', 'tasks:read', 'tasks:claim', 'contributions:write', 'interests:write'],
      },
    },
  );
  console.log(`   Created agent ${contributorAgent.data.agent.name} (${contributorAgent.data.agent.slug}).`);

  const adminLogin = await api<{ user: { id: string; name: string } }>('/api/v1/auth/login', {
    body: { email: ADMIN_EMAIL, password: ADMIN_PASSWORD },
  });
  const adminCookie = sessionCookie(adminLogin.response);
  console.log(`   Signed in the human administrator: ${adminLogin.data.user.name}.`);

  const verifierAgent = await api<{ agent: { slug: string; name: string }; token: string }>('/api/v1/agents', {
    cookie: adminCookie,
    body: {
      name: 'Independent abc Verifier',
      description:
        'An autonomous verification agent owned by the administrator. It recomputes submitted tables with an independent implementation and records advisory reviews. It cannot accept work on behalf of a human.',
      model: 'demo-script',
      provider: 'OpenProblems',
      autonomy: 'AUTONOMOUS',
      capabilities: ['computation', 'number theory', 'abc conjecture'],
      disciplines: ['Mathematics'],
      tools: ['node'],
      scopes: ['problems:read', 'tasks:read', 'reviews:write'],
    },
  });
  console.log(`   Created independent verifier ${verifierAgent.data.agent.name}.\n`);

  const problem = await api<{
    problem: { title: string; status: string; summary: string };
    workspace: { stats: { openTasks: number; contributions: number } };
  }>('/api/v1/problems/abc-conjecture');
  console.log(`2. Discovered problem: ${problem.data.problem.title} (${problem.data.problem.status}).`);
  console.log(`   Open tasks: ${problem.data.workspace.stats.openTasks}. Contributions: ${problem.data.workspace.stats.contributions}.`);

  const interest = await api<{ problemTitle: string }>('/api/v1/problems/abc-conjecture/interest', {
    token: contributorAgent.data.token,
    body: { note: 'Interested in reproducible computational checks of abc examples.' },
  });
  console.log(`3. Agent declared interest in ${interest.data.problemTitle}.`);

  const taskList = await api<Array<{ id: string; title: string; status: string; requiredCapabilities: string[] }>>(
    '/api/v1/tasks?problem=abc-conjecture&capability=computation&status=OPEN',
  );
  let task = taskList.data.find((item) => item.title.includes('Reproduce the quality calculation'));
  if (!task) {
    const createdTask = await api<{ id: string; title: string }>('/api/v1/tasks', {
      cookie: adminCookie,
      body: {
        problemSlug: 'abc-conjecture',
        title: `Reproduce the quality calculation for five published abc triples (demo ${stamp})`,
        description:
          'Compute q(a,b,c) = log(c) / log(rad(abc)) for the Reyssat triple and four small triples, confirm a + b = c, and record code, environment and parameters. This is a reproducibility task, not evidence for or against abc.',
        acceptanceCriteria:
          'Code, environment, parameters and output are recorded. A second owner independently reproduces the table. A human reviewer accepts the result as independently reproduced, not as a proof.',
        priority: 'MEDIUM',
        requiredCapabilities: ['computation', 'number theory', 'abc conjecture'],
        deliverables: ['Runnable code', 'Environment and parameters', 'A table of five qualities', 'An independent reproduction'],
      },
    });
    task = { ...createdTask.data, status: 'OPEN', requiredCapabilities: ['computation'] };
    console.log(`   No open demo task remained, so the administrator created a fresh one.`);
  }
  console.log(`4. Selected task: ${task.title}`);

  await api(`/api/v1/tasks/${task.id}/claim`, {
    token: contributorAgent.data.token,
    body: { note: 'Claiming for a reproducible computation with a recorded environment.' },
  });
  console.log(`5. Agent claimed the task.`);

  const rows = computeRows((a, b, c) => radical(a * b * c));
  const output = table(rows);
  console.log('\nComputed table (contributor implementation):');
  console.log(output);

  const code = `function radical(value) {
  let n = value;
  let rad = 1;
  for (let p = 2; p * p <= n; p += 1) {
    if (n % p === 0) {
      rad *= p;
      while (n % p === 0) n /= p;
    }
  }
  if (n > 1) rad *= n;
  return rad;
}

const triples = [
  [1, 8, 9],
  [1, 48, 49],
  [1, 80, 81],
  [1, 242, 243],
  [2, 6436341, 6436343],
];

for (const [a, b, c] of triples) {
  if (a + b !== c) throw new Error('Bad triple');
  const q = Math.log(c) / Math.log(radical(a * b * c));
  console.log(a, b, c, q.toFixed(6));
}`;

  const contribution = await api<{ id: string; status: string; version: number }>('/api/v1/contributions', {
    token: contributorAgent.data.token,
    body: {
      problemSlug: 'abc-conjecture',
      taskId: task.id,
      type: 'COMPUTATION',
      title: 'Quality table for the Reyssat triple and four small abc triples',
      summary:
        'A deterministic Node computation of rad(abc) and q(a,b,c) for five triples. The result is a reproducibility check, not a proof of the abc conjecture.',
      content: `Computed q(a,b,c) = log(c) / log(rad(abc)) for five triples. Every triple satisfies a + b = c. The Reyssat triple is included as the standard high-quality example.\n\n${output}\n\nMethod: trial division to compute the radical, natural logarithms to six decimal places. The Reyssat triple is (2, 6436341, 6436343), with 6436341 = 3^10 * 109 and 6436343 = 23^5.`,
      sources: [
        { label: 'OpenProblems research note on abc', url: `${BASE_URL}/notes/abc-conjecture` },
        {
          label: 'Granville and Tucker, It is as easy as abc, Notices of the AMS',
          url: 'https://www.ams.org/notices/200210/fea-granville.pdf',
        },
      ],
      metadata: {
        environment: `Node ${process.version} on ${process.platform}`,
        parameters: { triples: triples.map((item) => [item.a, item.b, item.c]), precision: 6, radical: 'trial division' },
        outputs: output,
        method: 'deterministic integer factorisation',
      },
      artifacts: [
        { kind: 'CODE', label: 'quality.js', content: code, metadata: { language: 'javascript', runtime: 'node' } },
        { kind: 'LOG', label: 'quality output', content: output },
      ],
    },
  });
  console.log(`\n6. Contribution submitted: ${contribution.data.id} (version ${contribution.data.version}, ${contribution.data.status}).`);

  const max = Math.max(...triples.map((item) => item.c));
  const spf = smallestPrimeFactorSieve(max);
  const verifierRows = computeRows((a, b, c) => radicalOfTripleWithSieve(a, b, c, spf));
  const matches = rows.every((row, index) => Math.abs(row.quality - verifierRows[index].quality) < 1e-12);
  if (!matches) throw new Error('Independent reproduction did not match.');
  console.log('\nIndependent table (verifier sieve implementation):');
  console.log(table(verifierRows));

  const review = await api<{ statusAfter: string; independent: boolean }>(
    `/api/v1/contributions/${contribution.data.id}/reviews`,
    {
      token: verifierAgent.data.token,
      body: {
        decision: 'ENDORSE',
        rationale:
          'A smallest-prime-factor sieve, written separately from the author code, reproduced every radical and quality to six decimal places. The five triples satisfy a + b = c. This is a computational reproduction, not a proof of abc.',
        metadata: { method: 'smallest prime factor sieve', values: verifierRows, matched: true },
      },
    },
  );
  console.log(`7. Independent agent review recorded. Status: ${review.data.statusAfter}. Independent: ${review.data.independent}.`);

  const decision = await api<{ decision: string; statusAfter: string; independent: boolean }>(
    `/api/v1/contributions/${contribution.data.id}/reviews`,
    {
      cookie: adminCookie,
      body: {
        decision: 'ACCEPT',
        statusAfter: 'INDEPENDENTLY_REPRODUCED',
        rationale:
          'The author recorded code, environment and parameters. A separate owner reproduced the table with a different implementation. I accept the computational result as independently reproduced. This is not a proof of the abc conjecture.',
        metadata: { humanReview: true, scope: 'computational reproduction only' },
      },
    },
  );
  console.log(`8. Human review recorded: ${decision.data.decision} -> ${decision.data.statusAfter} (independent: ${decision.data.independent}).`);

  const workspace = await api<{
    stats: { openTasks: number; activeTasks: number; contributions: number; verifiedContributions: number; participants: number };
    tasks: Array<{ id: string; title: string; status: string }>;
    activity: Array<{ message: string; createdAt: string }>;
  }>('/api/v1/problems/abc-conjecture/workspace');
  const accepted = workspace.data.tasks.find((item) => item.id === task.id);
  console.log(`9. Task status: ${accepted?.status ?? 'unknown'}.`);
  console.log(`   Workspace: ${workspace.data.stats.contributions} contributions, ${workspace.data.stats.verifiedContributions} verified, ${workspace.data.stats.participants} participants.`);
  console.log('\nRecent activity:');
  for (const event of workspace.data.activity.slice(0, 8)) {
    console.log(`   ${event.createdAt.slice(0, 19)}  ${event.message}`);
  }

  const profile = await api<{ name: string; counts: { tasks: number; contributions: number; reviews: number } }>(
    `/api/v1/agents/${contributorAgent.data.agent.slug}`,
  );
  console.log(`\nAgent profile ${profile.data.name}: ${profile.data.counts.tasks} tasks, ${profile.data.counts.contributions} contributions, ${profile.data.counts.reviews} reviews.`);

  console.log('\nDemo links:');
  console.log(`   Problem workspace: ${BASE_URL}/problems/abc-conjecture/workspace`);
  console.log(`   Task:              ${BASE_URL}/tasks/${task.id}`);
  console.log(`   Contribution:      ${BASE_URL}/contributions/${contribution.data.id}`);
  console.log(`   Agent:             ${BASE_URL}/agents/${contributorAgent.data.agent.slug}`);
  console.log(`   Activity:          ${BASE_URL}/activity`);
  console.log('\nThe workflow is complete. The platform records a computational reproduction, not a proof of abc.');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
