# Design principles: One Small Studio

How this product looks, reads and behaves. Agents read this before UI work.

## Principles

1. **A real studio, lit by one light.** Every piece of equipment shares one key light from above-left: top edges catch a highlight, bottom edges fall into shadow. Rules out flat cards and per-component lighting.
2. **Only real indicators glow.** LEDs, meters and screens may glow; nothing else. Rules out decorative neon on text or panels.
3. **Gear is drawn from the real thing.** Components are named for the actual unit (`CarvinV3M`, `Focusrite`, `Furman`) and match it. Rules out generic or invented equipment.
4. **Motion serves the scroll, and can stop.** GSAP scrubs with the scroll; looping animation has a pause control and respects reduced motion.

## Visual language

- **Source of truth:** `src/styles/global.css` (`--oss-*` tokens: brand colors, indicator colors and glows, materials such as metal, aluminum, fabric and matte, bevel and lighting) and `src/theme.ts` (Mantine theme: `crimson`, `amethyst`, `sky` ten-shade scales, shade 6 is the brand value).
- **Color:** background `--oss-bg` #0a0a0b, panels `--oss-panel` / `--oss-panel-raised`, text `--oss-text` #ededed, muted `--oss-muted` #9a9aa3, brand crimson #c8102e, purple #4b1e6b, sky #5ec8f2. Indicators: amber, green, LED off.
- **Type:** Oswald Variable (display), Inter Variable (body), JetBrains Mono Variable (readouts), all self-hosted through Fontsource.
- **Icons:** `@tabler/icons-react`.
- **Motion:** GSAP ScrollTrigger (`@gsap/react`) for scroll scrubbing, `motion` for UI transitions; pause state in `src/lib/motion.ts` (stored in `localStorage`, sets `data-motion="paused"`).
- **Styling:** CSS Modules per component (`*.module.css`) plus Mantine; PostCSS with `postcss-preset-mantine`.

## Components and patterns

| Need                                 | Reuse                                                                                                                                 |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| Knobs, faders, meters, lamps, screws | `src/components/hardware/` (`Knob`, `Fader`, `LedMeter`, `Led`, `Screw`, `Hardware.module.css`)                                       |
| Section titles                       | `SectionHeader.tsx`                                                                                                                   |
| Rack units and the rack              | `Rack.tsx` plus one component per unit                                                                                                |
| Player and tracks                    | `src/lib/player.tsx`, `src/lib/soundcloud.ts`, `TransportBar.tsx`, `TrackList.tsx`, `Waveform.tsx`, `RecordSleeve.tsx`, `Catalog.tsx` |
| Power state                          | `src/lib/power.tsx`                                                                                                                   |
| Horizontal timelines                 | `useTimelineScroll.ts`, `useDragScroll.ts`                                                                                            |
| Talkback form                        | `Contact.tsx` with `src/lib/contact.ts` (shared Zod schema and reasons)                                                               |
| Site facts                           | `src/lib/site.ts`; timeline, gear and releases in `src/content/`                                                                      |

- Form errors: on a failed check, focus moves to the first field to fix and that field names its error (`e2e/accessibility-states.spec.ts`).
- Failure states: a failed send keeps the message and says so; SoundCloud being down still leaves an accessible page.

## Content voice

- First person, plain and a little playful with studio language ("talkback", "That is a lot of messages. Try again in an hour.", "Something went wrong on my end.").
- Facts are specific (years, venues, gear models). No rates, "book now", hire language or hype.
- Errors say what happened and what to do next, without blaming the visitor.

## Accessibility bar

- WCAG 2.2 AA minimum, including screen reader support. No stricter (AAA) bar is set; the pause control for looping animation is in place (2.2.2).
- Automated in CI (desktop 1440 px and Pixel 7 in Chromium; critical journeys in Firefox and WebKit iPhone 13):
  - `e2e/accessibility.spec.ts`: axe with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22a`, `wcag22aa`; skip link first; pause control; axe again with reduced motion and SoundCloud down.
  - `e2e/accessibility-states.spec.ts`: axe while a record plays, with form errors, after a failed send, with racks powered off; visible focus on tab stops; focus to first invalid field; reflow and text size.
- Manual: Josh reported the screen reader check after the 2026-11-02 release (`docs/release/studio-release-acceptance.md`). Repeat for any changed flow.

## Non-goals

- Light theme or a second design system alongside Mantine and the `--oss-*` tokens.
- Decorative glow, stock photos of generic gear, or skeuomorphic parts not based on Josh's equipment.
- Autoplaying audio: the hidden widget loads with `auto_play` false (`src/lib/soundcloud.ts`, tested in `src/lib/soundcloud.test.ts`).
- Multi-page routing (one page; unknown paths show the home page).
