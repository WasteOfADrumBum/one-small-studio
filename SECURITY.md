# Security policy

## Reporting a vulnerability

Please report security problems privately, not in a public issue, pull request or discussion.

Use GitHub's private vulnerability reporting:
https://github.com/WasteOfADrumBum/one-small-studio/security/advisories/new

(The form works once private vulnerability reporting is switched on for this repository. If the
link shows a 404, open a public issue that says only "security contact needed", with no details,
and a private channel will be arranged.)

Helpful details: the URL or endpoint, what an attacker can do, steps or a request that reproduces
it, and the browser or client you used.

## Scope

In scope:

- The site at https://studio.onesmall.company/ (the front end in `src/` and the response headers
  and Content Security Policy set in `vercel.json`).
- The talkback API: the Express app in `server/`, served by Vercel through `api/index.ts`
  (`/api/contact` and `/api/health`).
- This repository's CI workflows and build configuration.

Out of scope:

- Vercel, Resend and SoundCloud themselves (report those to the vendor).
- Preview deployments behind Vercel Authentication, unless the issue also affects production.
- Volume attacks (denial of service, spam floods), automated scanner output with no demonstrated
  impact, and missing best-practice headers that carry no exploitable risk.
- Social engineering and anything needing physical access to the owner's devices.

## Supported versions

Only the current production deployment (the `main` branch) is supported. Fixes ship to production;
older deployments are not patched.

## What to expect

This is a one-person hobby project, so handling is best effort: an acknowledgement within about
7 days, then an assessment and, if the report is valid, a fix and a note in the advisory. There is
no bug bounty. Please give a reasonable time to fix before any public disclosure, and do not access
or change data that is not yours, send real talkback messages in bulk, or degrade the live site
while testing.
