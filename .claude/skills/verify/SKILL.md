---
name: verify
description: Verifies a change to One Small Studio (format, lint, types, Vitest API and unit tests, Playwright and axe browser tests with asset budgets, build, manual keyboard and screen reader pass, Vercel preview and production smoke); use after any code, content or config change and before opening or merging a pull request.
---

# Verify a change to One Small Studio

Run the steps that apply to the change. Report each as passed, failed or not run (with the reason), quoting the command and its summary line. Never skip or weaken a check to get green. Details: `docs/ci/README.md`, `docs/DEPLOYMENT.md`.

1. **Install:** `npm ci` (Node version from `.nvmrc`; `package.json` engines allow 22.12 or newer).
2. **Static checks:** `npm run format:check`, `npm run lint`, `npm run check` (tsc).
3. **Tests:** `npm test` (Vitest: player, content, contact schema, Express API with Resend mocked, `vercel.json` emulation, CI gate script). Add or update a test for changed behavior.
4. **Build and budgets:** `npm run build`, then `npm run budgets` (`scripts/check-budgets.mjs`).
5. **UI and accessibility:** `npm run e2e -- --project=desktop --project=phone` after a build, or `npm run test:e2e` (builds first). Specs in `e2e/`: `accessibility.spec.ts` and `accessibility-states.spec.ts` (axe with WCAG 2.2 A/AA tags, skip link, pause control, focus, reflow), `contact.spec.ts`, `journeys.spec.ts`, `security.spec.ts` (CSP and headers), `resilience.spec.ts`, `performance.spec.ts`, `site.spec.ts`. Cross-browser critical journeys: `npx playwright install firefox webkit && npm run e2e -- --project=firefox --project=webkit-phone`. The tests use `server/preview.ts` and a mail sink; no real email is sent.
6. **Security** (if dependencies, headers or workflows changed): `npm audit --audit-level=moderate` and `npm audit signatures`. gitleaks, actionlint and zizmor run in CI (versions in `.github/workflows/ci.yml`).
7. **Manual pass:** keyboard only through the changed flow (skip link, Tab order, visible focus, form errors, player controls, pause animations), then a screen reader pass (NVDA, Narrator or VoiceOver) of the same flow. List either as not run if you could not do it; never claim it from axe alone.
8. **Shortcut:** `npm run verify` runs steps 2 to 5 (Chromium desktop and phone) in one go. It does not cover step 6, Firefox, WebKit or CodeQL.
9. **Live deployment:** Vercel project `one-small-studio`. Each PR gets a Vercel preview behind Vercel Authentication (only the owner can open it); the talkback form answers 503 there by design. The required check is `gate` in `.github/workflows/ci.yml`. After merge to `main`, Vercel deploys https://studio.onesmall.company/; watch `.github/workflows/smoke.yml` (runs on the production `deployment_status`, every 6 hours and by hand; opens a `production-smoke` issue on failure). Locally: `npm run smoke` and `npm run smoke:browser`. Quick checks: `curl -s https://studio.onesmall.company/api/health` shows the deployed commit.

## Report format

```
1. Install: passed (`npm ci`: "added N packages")
3. Tests: passed (`npm test`: "Tests  N passed")
5. UI and accessibility: passed (`npm run e2e -- --project=desktop --project=phone`: "N passed")
7. Manual pass: not run (no screen reader available)
9. Live deployment: passed (Production smoke green for <sha>)
```
