# Product principles: One Small Studio

What this product is for and how to decide when goals compete. Agents read this before changing behavior, scope or copy.

## Purpose

- One Small Studio (https://studio.onesmall.company/) is the audio side of Joshua Small: thirty-plus years as a drummer, live since 2004, a 2011 Recording Workshop graduate, and years of front-of-house work.
- Audience: musicians, engineers, collaborators and anyone curious about his audio work. Visitors scroll through his real gear (drawn as hardware), his story and timeline, and play his releases through the SoundCloud widget.
- The "talkback" form (`/api/contact`) lets people reach him for networking, collaboration or a hello; messages arrive by email through Resend.
- It is also an engineering showcase: the hardware UI, tests and CI are part of the point.

## Principles

Ranked: when two conflict, the higher one wins.

1. **Non-commercial.** No rates, booking or sales anywhere (`src/lib/site.ts`, README, ROADMAP ground rules).
2. **Free tiers only.** Vercel Hobby, Resend free tier, SoundCloud. No paid service, even for a better rate limit (ROADMAP item 2, `docs/ci/exceptions.md` #5).
3. **Accurate to the real gear and history.** Equipment is drawn to match Josh's actual kit "as accurately as his photos"; facts live in `src/lib/site.ts` and `src/content/`, not in component copy.
4. **Accessible to everyone.** WCAG 2.2 AA, a pause control for looping animation, reduced motion respected; beats visual flourish.
5. **No admin, content in code.** Changes ship as PRs through CI; nothing to sign in to.
6. **Fast on phones.** Asset budgets (`npm run budgets`) and a bundle split on the roadmap.

## Scope

- In scope: the single-page site (hero, story/timeline, studio racks and PC tower, catalog with player, talkback form, outro), the Express API (`/api/health`, `/api/contact`), production smoke checks, the OG share image script.
- Out of scope: sales or booking, accounts or an admin page, a CMS, storing messages (the API only forwards email), paid services, a designed 404 page (exception #2 in `docs/ci/exceptions.md`).

## Quality bar

- The `gate` check in `.github/workflows/ci.yml` passes (static checks, Vitest, Chromium desktop and phone browser tests with budgets, Firefox and WebKit critical journeys, security, CodeQL).
- No new axe violations; keyboard and focus tests stay green.
- `.github/workflows/smoke.yml` is green on production after merge.
- Docs (`docs/DEPLOYMENT.md`, `docs/ci/`) updated with the behavior; exceptions dated with a review trigger.

## Decisions already made

- Stack: React 19, Vite, Mantine with a custom console theme, GSAP and Motion, Express 5 as one Vercel function (`api/index.ts`).
- Studio release approved by Josh on 2026-11-02 (`docs/release/studio-release-acceptance.md`); he later reported the header and screen reader checks.
- Contact email variables are Production only, so previews cannot email him; previews are behind Vercel Authentication.
- In-memory, per-instance rate limit accepted; Resend's 100/day cap is the backstop (`docs/ci/exceptions.md` #5).
- Private SoundCloud share tokens live in code on purpose (exception #8).
- `one-small-studio.vercel.app` redirects to the custom domain (ROADMAP item 3).
- TypeScript stays on 6.x until typescript-eslint supports 7; Playwright is bumped by hand (exception #4).

## Open questions

- Is Vercel Deployment Checks on for `gate`, so production is served only after CI passes (`docs/ci/exceptions.md` #6)?
- Is the vercel.app address set to Standard Deployment Protection so the 308 redirect is visible to anonymous visitors (ROADMAP item 3)?
- Error alerting for failed talkback sends: wanted, and which free option (ROADMAP item 4)?
