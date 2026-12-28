<!-- generated from .engineering/state.json (revision 10) -->

# Handoff: one-small-studio

Read this, then **verify against GitHub** (branch head, open PRs, CI) before continuing. Nothing below is independently verified.

- Checkpoint: revision 10, `handoff-refresh-2026-12-28`, 2026-12-28T16:14:09Z by Claude Code (claude-opus-5-5)
- Written by: a local edit that the agent then pushed; confirm the branch head matches
- Uncommitted work outside this checkpoint: **none**

## Continue with

Trust GitHub over this file. Context docs: docs/PRODUCT.md, docs/DESIGN.md, docs/SECURITY.md (threat model), .claude/skills/verify/SKILL.md. Protect main ruleset is active (checked 2026-12-28). CI/CD exceptions review by 2027-05-05.

## Unfinished

- Owner: confirm Vercel Deployment Checks is on for gate (docs/ci/exceptions.md #6)
- Owner: Standard Deployment Protection on the vercel.app address so the 308 redirect is visible (ROADMAP item 3)
- Owner: error alerting for failed talkback sends, wanted or not (ROADMAP item 4)

## Blockers

_none recorded_

## Decisions

- [human] No MongoDB: contact messages are emailed through Resend (Joshua Small, PR #14)
- [human] No admin page; content lives in code (Joshua Small, 2026-10-26)
- [agent] Canonical public address is https://studio.onesmall.company/ (the vercel.app address is behind Vercel Authentication)
- [human] Studio release approved by Joshua Small (owner-reported; recorded by the agent, not approved by it) (Joshua Small, project thread "Close Studio release", 2026-11-02 18:08 UTC)
- [agent] One required check, CI / gate, decides merge and (once Deployment Checks is on) production
- [agent] Browser CI runs inside the official Playwright image pinned by digest instead of installing browsers and apt packages per job

## Constraints

- Free tiers only; no paid services or billing changes
- No redesign, new music or commercial features in the Studio release
- Any new third-party host must be added to the CSP in vercel.json
- Production redeploys and release approval belong to Joshua Small
- Roadmap: ROADMAP.md
- CI/CD exceptions and review dates: docs/ci/exceptions.md (review by 2027-05-05)

## Unresolved decisions

- vercel.app address protection (ROADMAP item 3, owner)
- Talkback error alerting (ROADMAP item 4, owner)
