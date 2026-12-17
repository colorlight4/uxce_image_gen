# Handoff 029 — M6 a11y leftovers

- **Task IDs:** T-062, T-063, T-064 (new); closes T-040, T-057, T-051. Milestone M6, session 3 of 4
- **Goal:** Fix the three LOW a11y leftovers and record the passed device round.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoff 028, PLAN.md M6, css/style.css, src/ui/step-tagline.mjs, step-image.mjs, step-details.test.mjs

## Result

- **Changed files:** css/style.css, src/ui/step-tagline.mjs, src/step-details.test.mjs, TASKS.md, PLAN.md
- **Checks run + output:** check-config → `OK: config is valid`; check-assets → `OK: all 10 referenced asset files exist`; all src/*.test.mjs pass.
- **Acceptance criteria met:** PLAN M6 keyboard, test matrix, WCAG ticked; MAINTENANCE item left open (session 4).

## Decisions

- T-062: `content: "✓ " / ""`. Only other `content:` in css is the new badge (also alt-texted); no `::before/::after` in src or index.html.
- T-063: instead of thickening the border 3→5px (would shift layout), an outer `box-shadow: 0 0 0 2px` ring + ✓ badge (`::after` on the label, fg/bg colours, works in light+dark).
- T-064: refocus flag set before replaceChildren, applied after checked state is set (checked radio, else first). Test added to step-details.test.mjs (stub got focus/contains).

## Do-not-touch (next session)

- config/schema.json, config.

## Open questions / risks

- Not browser-verified: badge position/ring look, VoiceOver reading.

## Suggested next step

- Session 4: MAINTENANCE.md.
