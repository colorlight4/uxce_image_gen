# Handoff 047 — page jumps at its end (scroll anchoring)

- **Task IDs:** T-116, milestone M6b (follow-up)
- **Goal:** Safari 27 does not correct the scroll position on its own.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/046, css/style.css (first 25 lines)

## Result

- **Changed files:** css/style.css (one line), TASKS.md, this file. No schema change.
- **Checks run + output:** check-config OK; check-assets OK (3 unreferenced files listed, as before this change); all src/*.test.mjs pass. Headless Chrome: `overflowAnchor` is `none` at 390×753, 1440×900 and 667×331; screenshots at top and end are byte-identical with anchoring `auto` and `none`.
- **Acceptance criteria met:** all in Chrome. **Not checked:** a real iPhone.

## Decisions

- None.

## Open questions / risks

- Scroll anchoring is the most likely cause, not a proven one; Chrome cannot reproduce the jump.

## Suggested next step

- iPhone check: footer shows Version 27.56-dev; flick to the end ten times and let it rest untouched. A soft bounce is normal, a sudden snap back is the bug.
