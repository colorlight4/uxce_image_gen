# Handoff 048 — snap at the page end (overscroll)

- **Task IDs:** T-117, milestone M6b (follow-up)
- **Goal:** Safari on the iPhone no longer slides past the page end and snaps back.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/047, css/style.css (first 25 lines)

## Result

- **Changed files:** css/style.css (T-116 `overflow-anchor` line replaced by the T-117 media query), TASKS.md, this file. No schema change.
- **Checks run + output:** check-config OK; check-assets OK (3 unreferenced files listed, not from this change); 24 test files, 0 failed. Chrome computed `overscroll-behavior-y` of `html` and `body`: 390×753 `none`, 1440×900 `auto`, 667×331 `none`.
- **Acceptance criteria met:** computed values. Screenshots at the three sizes show the normal layout; they were not pixel-compared with before (the property changes scrolling only). **Not checked:** a real iPhone.

## Background (Felix's iPhone test, about five flicks each)

- As before: 7 snaps, up to 85px. Button bar not fixed: 5. Preview not pinned: 9. No `viewport-fit=cover`: 7.
- `overscroll-behavior-y: none`: 1 small snap of 22px. Inner scroll container: 0, but Safari's toolbar never collapses, so not used.
- T-116 (`overflow-anchor`) had no effect.

## Decisions

- None.

## Open questions / risks

- In testing, one small snap (22px) remained, so it may not disappear completely.
- The rule also switches off the bounce (and Android pull-to-refresh) below 900px.

## Suggested next step

- iPhone check: footer shows Version 27.57-dev; flick to the end ten times; Safari's toolbar still shrinks on scrolling down and returns on scrolling up; footer fully readable.
