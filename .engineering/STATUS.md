<!-- generated from .engineering/state.json (revision 12); edit state.json through a checkpoint, not this file -->

# one-small-studio: development status

All values are **agent-reported**, not independently verified. Check GitHub before relying on them.

- Milestone: Studio 1.0 released and owner-approved; maintenance
- Active task: none recorded
- Branch: `claude/prevention`
- Recorded commit: `7a31605` on `claude/prevention`
- Last checkpoint: 2026-12-30T18:14:13Z by Claude Code (Claude Duet)

## Next action

Nothing queued for agents. Next options are owner calls in ROADMAP (items 3 and 4).

## Completed

- PR #30 (phone timeline) merged 2026-11-06
- Dec 2026 audit PRs merged: #49 vercel.app redirect, #50 SECURITY.md and ruleset file, #51, #52 semver, #55
- PR #53 (2026-12-19): ModsPack release check in advisory mode
- PR #59 (2026-12-26): product, design and threat model docs plus a verify skill
- PR #60 (2026-12-28): minor and patch dependency group
- PR #63 (2026-12-28): AI provenance adopted: agents sign commits (AI-Agent trailers), fill the PR Provenance section and append .engineering/PROVENANCE.md; advisory Provenance check added
- PR #64 (2026-12-30): Dependabot auto-merge for non-major updates once required checks pass;CodeQL scanning (JavaScript/TypeScript and workflows) (One Small Engineering docs/pr-watch.md)

## In progress

_none recorded_

## Tests (agent-reported)

- `format:check, lint, vitest (79), budgets, playwright desktop+phone (125 passed, 9 skipped)`: pass at `a0e4ed6`, 2026-11-06T23:45:00Z
- `npm run format:check (prettier) && npm run lint && tsc --noEmit`: pass at `1f8a7e7`, 2026-11-06T17:47:00Z
- `vitest run scripts/ci (10, incl. playwright-image)`: pass at `1f8a7e7`, 2026-11-06T17:47:26Z
- `GitHub CI on PR #28 (all jobs + gate)`: pass at `1f8a7e7`, 2026-11-06T17:52:47Z
- `GitHub CI push on main ad79b90 (attempt 1 fail (browser install), attempt 2 pass)`: pass at `ad79b90`, 2026-11-06T17:58:00Z
- `Production smoke (deployment_status) (pass (13 ok; 4 browser))`: pass at `ad79b90`, 2026-11-06T17:37:28Z
- `Production smoke (dispatch, never-live SHA, expected failure) (fail as intended; issue #29 opened)`: fail at `ad79b90`, 2026-11-06T17:50:16Z
- `Production smoke (dispatch, ad79b90) (pass; issue #29 closed)`: pass at `ad79b90`, 2026-11-06T17:51:41Z
- `Production smoke (schedule)`: pass at `ad79b90`, 2026-11-06T18:24:00Z
- `Production smoke (dispatch from PR #28 branch, inside the Playwright container)`: pass at `9ad513a`, 2026-11-06T18:28:31Z

## Unverified changes

- Email delivery of the smoke issue depends on the owner's GitHub notification settings; only the issue itself was observed
- Firefox and WebKit run only in CI; not run locally
- Production headers and screen reader behavior: owner-reported tested by Joshua Small (2026-11-02); not run or observed by an agent
- Owner-reported (Joshua Small, 2026-11-02): music plays in production; contact emails arrive
