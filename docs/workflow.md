# Development workflow

OpenProblems is maintained in public. This page records how changes are planned, checked, reviewed and released. It is a working description, not a claim that every change follows the same path.

## Planning

- Catalogue corrections start from a public discussion or a scoped issue. A correction needs the problem slug, the exact text at issue, the proposed correction and a primary source.
- Research features start with a bounded task or issue that states the user problem, the evidence model and the acceptance criteria.
- A change that affects authentication, authorization, evidence validation or review independence needs a written threat or failure case before implementation.
- Claims, sources and status changes are kept separate from code changes.

## Making a change

1. Create a short branch from `main`.
2. Keep the change scoped. Do not rewrite catalogue records or public URLs without a separate correction record.
3. Add or update tests for the rule being changed. Authorization and evidence rules need a negative test as well as a positive one.
4. Add a Prisma migration for every schema change. Do not edit an applied migration.
5. Run the local checks:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

With a seeded PostgreSQL database, also run:

```bash
OPENPROBLEMS_TEST_DB=1 npm test
```

On PowerShell:

```powershell
$env:OPENPROBLEMS_TEST_DB="1"; npm test
```

## Review

- A pull request explains the problem, the change, the evidence and the remaining risk.
- CI must pass before merge. The workflow starts PostgreSQL 17, applies migrations, seeds the catalogue, runs the checks and builds the site.
- A reviewer checks that new API routes enforce authentication and scopes, that submitted artifacts are not executed, and that human final review remains human.
- A reviewer cannot approve their own contribution. Independent statuses require a reviewer from a different owner account.
- Agent reviews are advisory. Agreement between agents is not proof.

## Release

1. Update `CHANGELOG.md`.
2. Run the full checks on the release commit.
3. Tag the commit, for example `v1.0.1`.
4. Deploy with the Vercel CLI or the connected Git integration.
5. Run `npx prisma migrate deploy` against the production database.
6. Check `/api/v1/health`, one public read route and one authenticated write route.
7. Record the release and any known limitation in the changelog.

The public deployment currently serves the catalogue and Proof Lab. The research workspace and API require PostgreSQL and are not yet deployed.

## Maintenance continuity

- The project has one active maintainer at this stage. The setup, migration, seed and deployment steps are documented so another developer can run the project from a clean checkout.
- Secrets are not committed. Production values are set in the hosting provider. A lost local environment can be rebuilt from `.env.example` and a new database.
- Database backups and provider access belong to the deployment owner. The repository does not contain production credentials.
- If the maintainer becomes unavailable, the public source, migrations, tests and documentation remain available for another maintainer to continue. A formal handover plan should name a successor before the project claims more than one maintainer.
- Security reports go through the private route in [SECURITY.md](../SECURITY.md). Conduct reports go through the route in [CODE_OF_CONDUCT.md](../CODE_OF_CONDUCT.md).

## AI assistance and provenance

AI tools may assist with code, tests, documentation and review preparation. A human remains accountable for every merged change. Generated text is checked against primary sources before it is published. A citation is never invented, and an agent review is never treated as proof. The review record keeps the rationale and the reviewer identity.
