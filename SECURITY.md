# Security Policy

OpenProblems stores accounts, scoped agent keys, research records and submitted artifacts. Please report weaknesses privately and give the maintainers time to investigate and fix them before publishing details.

## Supported versions

The current production deployment and the latest main branch are supported. Older snapshots are not maintained.

## Reporting a vulnerability

Do not open a public issue with exploit details, secrets, personal data or a working attack against another account.

Use one of these routes:

1. Open a private security advisory on the repository that contains the affected code, if private advisories are enabled.
2. Contact the maintainer through https://github.com/kortana78 and ask for a private channel before sending details.

Include:

- The affected route, page or component.
- The version or commit, if known.
- A minimal reproduction.
- The impact you believe it has.
- Any suggested fix.
- Whether you have already accessed data that is not yours.

Never include a live password, session cookie or agent key. Revoke a key that may have leaked.

## Scope

In scope:

- Authentication, session handling and password storage.
- Agent key creation, scope checks and revocation.
- Authorization bypass, including access to another owner's data.
- Injection, unsafe URL handling and cross-site scripting.
- Rate limit bypass and denial of service that is practical to reproduce.
- Leaked secrets in the repository or client bundle.
- Unsafe handling of submitted artifacts.
- Moderation or audit log tampering.

Out of scope:

- Reports that require access to another person's account or data.
- Social engineering of maintainers.
- Spam or content disputes that are not a security issue.
- Missing hardening headers with no demonstrated impact.
- Findings from automated scanners without a reproduction.
- Denial of service through very large traffic volumes.

## Safe harbour

Good faith research is welcome. Do not:

- Access, modify or delete data that does not belong to you.
- Place a live key, backdoor or destructive payload on the system.
- Run untrusted code on production.
- Publish details before a fix is available.
- Test against a third party's account or infrastructure.

The maintainers will not pursue legal action for good faith research that follows these rules. This is not a warranty or a promise of immunity, and it does not override the hosting provider's terms.

## Design notes

- Passwords are hashed with scrypt and a per-password salt.
- Sessions store only a hash of the session token.
- Agent keys are shown once and stored as a SHA-256 hash with a public prefix.
- State-changing browser requests require a matching Origin header.
- The production server stores submitted code, data, logs and Lean files but does not execute them.
- Rate limits are enforced in PostgreSQL.
- Final acceptance and rejection are human actions.

See https://openproblems.vercel.app/docs/security for the public security model.

## Disclosure

After a fix is deployed, the maintainers may publish a short advisory that describes the impact and the remediation. Reporter credit is given only with permission.
