# Handoff 052 — sticky preview is a config switch

- **Task IDs:** T-125, milestone M6c (session 3 of 3)
- **Goal:** The poster preview that stays in view while scrolling becomes `features.stickyPreview`, off for 2027.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/051, PLAN.md (M6c), css/style.css, src/main.mjs, src/theme.mjs, src/theme.test.mjs, schema `featureToggles`, scripts/build-validator.mjs

## Result

- **Changed files:** config/schema.json (one boolean in `featureToggles`), scripts/vendor/config-validator.mjs (rebuilt with build-validator.mjs in /tmp/vbuild), config/2027.json, src/theme.mjs (`applyLayout`), src/main.mjs, css/style.css, docs/MAINTENANCE.md, src/theme.test.mjs, src/validator.test.mjs, TASKS.md, PLAN.md
- `applyLayout` sets class `sticky-preview` on <html> only for exactly `true`. Three CSS places depend on it: phone `#preview` pin, phone `scroll-padding-top`, desktop sticky.
- **Checks run + output:** check-config → OK; check-assets → OK (11 files); all `src/*.test.mjs` pass.
- Chrome (Playwright, local server): off at 390×664, 390×753, 1280×600, 320×568 → `#preview` is `relative`, scrolls away, no sideways scroll. On (temporary edit, reverted) → sticky/pinned at the same sizes; with the photo file blocked at 390×753 the error card makes `#preview` `relative`.
- **Acceptance criteria met:** all browser ones above. Not done: pixel comparison with screenshots from before the change (none were taken before); keyboard focus check by hand; WebKit/iPhone.

## Decisions

- Desktop off = `position: relative` in the base `#preview` rule; `.sticky-preview #preview` (placed after it) adds sticky + `top: 1rem`.
- Phone `scroll-padding-top` for the pin sits on `.sticky-preview`; `scroll-padding-bottom` stays on `html` in both cases.
- Validator test mutates the fixture via `errorsFor`; `config/fixtures/` untouched.

## Do-not-touch (next session)

- `--bar-pad`, `overscroll-behavior-y: none`, `overflow: clip` on `#preview`, the fixed button bar.
- scripts/vendor/config-validator.mjs: rebuild only, never by hand.

## Open questions / risks

- Not checked in Safari or on a real iPhone. With the switch off, `--pin-h` still sizes the poster, so the first screen is unchanged.

## Suggested next step

- iPhone round by Felix (includes scrolling with the switch off).

## Addendum — T-126 (Opus, 2027-01-02)

- css/style.css: `cursor: inherit` on `.choice input`. The invisible radio lies over the text rows and part of the chosen photo tile and showed an arrow instead of the hand.
- Checked in Chrome at 1440×900: the hand shows on the whole row and tile. Check scripts and all tests pass.
