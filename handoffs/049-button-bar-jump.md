# Handoff 049 — button bar jumps while Safari's toolbar slides

- **Task IDs:** T-118, milestone M6b (follow-up)
- **Goal:** the space under "Save or share" stays constant, so the button moves smoothly with the toolbar.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/046, 048, css/style.css (phone portrait block)

## Result

- **Changed files:** css/style.css (`--bar-pad`, used by `.cta-bar`, `body` and `html` scroll padding), TASKS.md, this file. No schema change.
- **Checks run + output:** check-config OK; check-assets OK; 24 test files, 0 failed. Headless Chrome, `bottomMax: 34`, inset 0 → 34 → 17 → 0, scrolled to the end, 390×753 and 390×664, with and without the error card:
  - button bottom to viewport bottom: before 14 / 34 / 17 / 14, after 34 at every step
  - footer end vs bar top: 603.75 / 604, with error card 524.75 / 525 (390×753); same relation at 664
  - 1440×900 and 667×331, top and end: screenshots byte-identical before and after
- **Acceptance criteria met:** all in Chrome. **Not checked:** a real iPhone.

## Decisions

- The error card was shown by un-hiding its element, not by causing a real error.

## Open questions / risks

- While the toolbar is showing, the button sits 20px higher than before (accepted).
- A browser without `safe-area-max-inset-bottom` reserves 34px under the button on every phone in portrait.

## Suggested next step

- iPhone check: footer shows Version 27.58-dev; scroll down and up ten times; the button follows the toolbar without a jump and stays clear of the home indicator.
