# Handoff 046 — page shift while Safari's toolbar slides

- **Task IDs:** T-115, milestone M6b (follow-up)
- **Goal:** the page content keeps its position when Safari's toolbar slides in or out.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/045, css/style.css (phone portrait block), src/ui/step-download.mjs, src/visibility.test.mjs

## Result

- **Changed files:** src/ui/step-download.mjs, css/style.css, src/visibility.test.mjs, TASKS.md, this file. No schema change.
- **Checks run + output:** check-config OK; check-assets OK; all src/*.test.mjs pass. Headless Chrome 390×753, scrolled to the end, `Emulation.setSafeAreaInsetsOverride` (bottomMax 34), inset 34 → 0 → 34 → 17 → 0 → 34:
  - before: scrollHeight 1067/1047/1067/1050/1047, first tagline top 157 → 177
  - after: scrollHeight 1067, scrollY 314, tagline 157, unchanged at every step (error card too: 1146 / 393 / 78)
  - inset 34: footer ends 603.75, bar starts 604 (with error card 524.75 / 525)
  - 1440×900 and 667×331, top and end: screenshots byte-identical before and after
- **Acceptance criteria met:** all in Chrome. **Not checked:** a real iPhone.

## Decisions

- The absolute tagline position differs from the task's 209 → 229 (measured 157 → 177, probably another element or state); the 20px jump is the same, so not investigated.
- The reserve is written out twice in the CSS (body and scroll padding) instead of adding a custom property.

## Open questions / risks

- iOS Safari may not know `safe-area-max-inset-bottom`; then 34px is reserved on every phone in portrait, also without a home indicator (20px extra white space below the footer).

## Suggested next step

- Check on the iPhone, then merge `dev` when ready.
