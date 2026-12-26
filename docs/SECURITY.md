# Threat model: One Small Studio

What this project protects, from whom, and how. Agents use it to calibrate security work: keep every control listed here, and do not add friction for threats marked accepted or out of scope. Vulnerability reporting: see the root [`SECURITY.md`](../SECURITY.md).

## System summary

- Static React/Vite site on Vercel Hobby at https://studio.onesmall.company/ (`one-small-studio.vercel.app` redirects there).
- One Vercel serverless function (`api/index.ts`) runs the Express 5 app in `server/app.ts`: `GET /api/health` and `POST /api/contact`.
- The contact ("talkback") form forwards each message to Resend's API as a plain-text email. Nothing is stored; there is no database and no login.
- SoundCloud's Widget API plays music in a hidden iframe from `w.soundcloud.com`.
- GitHub Actions run CI, CodeQL and a read-only production smoke. No LLM or AI service is called.

## Assets

| Asset                                              | Why it matters                                          |
| -------------------------------------------------- | ------------------------------------------------------- |
| `RESEND_API_KEY` and the inbox address             | Sending mail as the site; the owner's private email     |
| Visitor messages in transit (name, email, message) | Visitors' personal data                                 |
| Integrity of the deployed site                     | Defacement or injected script would reach every visitor |
| Repo, workflows and lockfile                       | Path to production through CI and Vercel                |
| Owner's Resend free quota (100/day)                | Spam could block real messages                          |

## Actors

- Anonymous visitor or bot: the site, `/api/health`, `/api/contact`.
- Another website trying to post to the API from a visitor's browser.
- SoundCloud (third-party script and iframe allowed by the CSP).
- Compromised npm package or GitHub Action.
- Pull request author (public repo): code runs in CI with no secrets.

## Entry points and trust boundaries

- `POST /api/contact` JSON body (`server/routes/contact.ts`, schema in `src/lib/contact.ts`).
- `GET /api/health`.
- Headers the function reads: `Origin`, `Host` / `X-Forwarded-Host`, `X-Forwarded-For` (Vercel overwrites it; one proxy hop trusted).
- SoundCloud widget messages and track data shown in the player.
- Workflow triggers: `pull_request`, `push`, `merge_group`, `deployment_status`, `schedule`, `workflow_dispatch`.

## Threats and controls

| Threat                                       | Control                                                                                                                                                                              | Enforced in                                                                    | Status                                             |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ | -------------------------------------------------- |
| Cross-site posts to the API                  | Mutating requests must carry an `Origin` whose host matches the request host                                                                                                         | `server/app.ts`, `server/app.test.ts`                                          | in place                                           |
| Oversized or malformed bodies                | `express.json` limit 16 KB (413); malformed JSON 400; Zod limits on every field                                                                                                      | `server/app.ts`, `src/lib/contact.ts`                                          | in place                                           |
| Contact spam and quota exhaustion            | Honeypot with a fake success; 3 messages per sender per hour keyed by a hash of the IP; Resend daily cap as backstop                                                                 | `server/routes/contact.ts`                                                     | partial (in-memory, reset on cold start; accepted) |
| Rate-limit bypass with a forged client IP    | `trust proxy` set to exactly one hop                                                                                                                                                 | `server/app.ts`                                                                | in place                                           |
| Email header or HTML injection               | Sent through Resend's JSON API as plain text; name collapsed to one line; reply-to is a validated email                                                                              | `server/mail.ts`                                                               | in place                                           |
| Inbox address or key exposed                 | Only in Vercel environment variables (Production scope); `/api/health` says only whether mail is configured                                                                          | `server/mail.ts`, `server/app.ts`                                              | in place                                           |
| Previews emailing the owner or leaking       | Mail variables are Production only; previews behind Vercel Authentication                                                                                                            | Vercel project settings (`docs/DEPLOYMENT.md`)                                 | in place                                           |
| Internal errors leaking                      | Error handler returns generic messages; Resend errors only in Vercel logs; message bodies never logged                                                                               | `server/app.ts`, `server/routes/contact.ts`                                    | in place                                           |
| XSS and script injection                     | React escaping; CSP `script-src 'self' https://w.soundcloud.com`, no `unsafe-inline` or `unsafe-eval`; `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`                  | `vercel.json`, `e2e/security.spec.ts`                                          | in place                                           |
| Clickjacking                                 | `frame-ancestors 'none'` and `X-Frame-Options: DENY`                                                                                                                                 | `vercel.json`                                                                  | in place                                           |
| Unwanted browser features                    | `Permissions-Policy` denies camera, microphone, geolocation, payment, USB                                                                                                            | `vercel.json`                                                                  | in place                                           |
| Test server drifting from production headers | Local server applies rules read from `vercel.json` and refuses patterns it cannot emulate                                                                                            | `server/vercel-config.ts`, `server/preview.ts`, `server/vercel-config.test.ts` | in place                                           |
| Real email sent by tests                     | Tests swap Resend for an in-process sink and overwrite mail settings with dummies                                                                                                    | `server/testing/mail-sink.ts`, `server/preview.ts`                             | in place                                           |
| Workflow injection or token abuse            | Actions pinned to SHAs; `permissions: {}` at top, per-job grants; only CodeQL gets `security-events: write` and only the smoke alert jobs get `issues: write`; actionlint and zizmor | `.github/workflows/*.yml`, `ci.yml` security job                               | in place                                           |
| Vulnerable or tampered dependencies          | `npm ci` from the lockfile; `npm audit --audit-level=moderate` with no allowlist; `npm audit signatures`; Dependabot weekly; CodeQL `security-extended` (JS/TS and Actions)          | `.github/workflows/ci.yml`, `.github/dependabot.yml`                           | in place                                           |
| Secrets committed                            | gitleaks over the tree in CI                                                                                                                                                         | `.gitleaks.toml`, `ci.yml`                                                     | in place                                           |
| Unreviewed changes reaching production       | "Protect main" ruleset: PR required, `gate` required and up to date, no force push                                                                                                   | `.github/rulesets/main.json`, `scripts/ci/gate.mjs`                            | in place                                           |
| Production served before CI passes           | Vercel Deployment Checks on `gate`                                                                                                                                                   | Vercel dashboard (`docs/ci/exceptions.md` #6)                                  | partial (owner setting, unverified)                |

## Secrets and configuration

- Vercel environment variables, Production scope only: `RESEND_API_KEY`, `CONTACT_TO`, optional `CONTACT_FROM`. Vercel supplies `VERCEL_GIT_COMMIT_SHA`. Names in `.env.example`.
- GitHub Actions uses only the built-in `github.token` (smoke issue jobs). No repository secrets are needed.
- Local and test only: `PORT`, `SMOKE_URL`, `SMOKE_LOCAL`, `EXPECTED_SHA`, `WAIT_SECONDS`.

## Accepted risks

Full list with review triggers: `docs/ci/exceptions.md` (review by 2027-05-05).

- Rate limit is per function instance and resets on cold start; a shared store would need a new or paid service. Resend's 100/day cap is the backstop.
- CSP keeps `style-src 'unsafe-inline'` for Mantine and React inline styles; scripts stay locked down.
- SoundCloud is a trusted third-party script origin; a compromise there could run script on the page. Needed for the player.
- Private SoundCloud share tokens are in public source by design: the browser needs them, and they only let someone hear an unlisted album the site already plays.
- `deployment_status` runs the workflow file from the deployed commit; the smoke workflow holds no secrets and only writes issues.

## Out of scope

- Denial of service and volume attacks (Vercel platform protections only, free tier).
- Compromise of Vercel, Resend, SoundCloud or GitHub, or of the owner's accounts and devices.
- Delivery guarantees for email (the API reports only "accepted").

## Guidance for agents

- Free to change without extra review: copy, content in `src/content/` and `src/lib/site.ts`, components and styles, tests, docs, new read-only API routes that use no secrets.
- Never weaken: the Origin check, body limit and Zod schema, honeypot and rate limit, `trust proxy` setting, plain-text email path, the CSP and other headers in `vercel.json` (add a host only when a feature needs it, with a test), Production-only mail variables, workflow pinning and permissions, the audit, gitleaks and CodeQL jobs, the `gate` check. Never log message bodies, the inbox address or the API key.

## Review log

- 2026-12-26: first version, written from the code at 52ff43e.
