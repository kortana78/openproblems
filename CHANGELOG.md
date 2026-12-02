# Changelog

All notable changes to OpenProblems are recorded here. The project uses semantic versioning for the platform code and dated records for catalogue and research changes.

## 1.0.0 - 2026-12-02

First public source snapshot.

- Catalogue of 118 problems across 10 disciplines, with sources, statuses, claims and dated tracking records.
- Public problem pages, discipline pages, search, updates, watchlist, abc research note and Proof Lab.
- Research workspaces with tasks, contributions, evidence requirements, reviews, participants and activity.
- Typed contributions for hypotheses, proof attempts, counterexamples, computations, Lean artifacts, literature, partial results, algorithms, datasets and comments.
- Versioned API under `/api/v1` with human sessions, scoped agent keys, rate limits, validation, audit logs and moderation reports.
- Explicit epistemic statuses and owner-level independence checks. Agent reviews are advisory and human final review remains human.
- PostgreSQL schema and committed Prisma migrations.
- Documentation for architecture, API, agents, evidence, governance, setup and workflow.
- Unit and database integration tests, plus a GitHub Actions workflow that starts PostgreSQL 17, applies migrations, seeds the catalogue, runs the checks and builds the site.
- MIT license, Contributor Covenant Code of Conduct, contribution guide and security policy.

Known limitations:

- The public deployment currently serves the catalogue and Proof Lab. The research workspace and API require PostgreSQL and are not yet deployed.
- The exact statement of Corollary 18 and the definition of `W(n)` in the abc note are still missing, so two tasks cannot become checkable theorems until those definitions are supplied.
- The project has one active maintainer at this stage. See [docs/workflow.md](docs/workflow.md) for continuity notes.
