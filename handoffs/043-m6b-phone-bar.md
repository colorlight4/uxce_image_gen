# Handoff 043 — phone button bar and picture

- **Task IDs:** T-096, T-097, milestone M6b (round 4, session 2 of 4)
- **Goal:** on phones nothing shows through the button bar, the bar is always in view in portrait, a swipe on the picture scrolls the page.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/042, css/style.css, src/ui/crop-control.mjs

## Result

- **Changed files:** css/style.css (only), TASKS.md (T-096, T-097 added, done).
- **CSS:** removed the `@supports color-mix` rule that made `.cta-bar` 88% see-through with `backdrop-filter`; breakpoint 559/560 → 499/500 px (both media queries and comments); `.preview-canvas` `touch-action: pan-y`, `none` only under `#preview:has(.crop-control:not([hidden]))`; `overflow: clip` on `#preview` in the phone portrait query only.
- **Checks run:** check-config OK, check-assets OK, all `src/*.test.mjs` pass.
- **Seen in headless Chrome (CDP device emulation, local server, step 1 with a stock photo):**
  - 390×753, 390×664, 360×640: bar `position: fixed`, background rgb(255,255,255), `backdrop-filter: none`, button inside the viewport, `#preview` sticky with `overflow: clip`.
  - 375×553: bar fixed at the bottom (top 472, bottom 553), button 487–539, fully visible without scrolling.
  - 667×331: bar static (`display: contents`), button in the page flow, nothing fixed.
  - 1440×900: bar static, `#preview` overflow visible, unchanged rules.
  - `touch-action` on the picture: `pan-y` at every size with a stock photo.
- **Not checked in the browser:** own photo (`touch-action: none`, drag, zoom slider), footer above the bar after upload and after saving, the 34 px safe area (headless Chrome has no safe-area inset), the shadow on the photo tiles while scrolled. The CSS for these is plain and untouched in logic, but I did not look at them.

## Decisions

- `overflow: clip` (not `hidden`) so `#preview` stays sticky and is not a scroll container. It also clips the shadow on tablets in portrait (same query), which is wanted.
- The `:has` rule sits above the base rule; the id selector wins regardless of order.

## Open questions / risks

- Everything under "Not checked" needs a look on the iPhone (checklist in the reply).
- Chrome's `clip` is fine; iOS Safari supports `overflow: clip` from 16, our minimum.

## Suggested next step

- Session 3 (new look, header, tagline list, wording).
