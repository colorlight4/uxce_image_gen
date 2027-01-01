# Handoff 051 — "Save or share" after a swipe

- **Task IDs:** T-124, milestone M6c (session 2 of 2)
- **Goal:** "Save or share" never uses the line from before the swipe.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/050, src/ui/poster-rail.mjs, src/poster-rail.test.mjs, src/share.mjs, src/ui/step-download.mjs

## Result

- **Changed files:** src/ui/poster-rail.mjs, src/poster-rail.test.mjs, TASKS.md
- The nearest poster is chosen during the swipe. While the rail scrolls by itself, passed posters are not chosen.
- **One difference from the planned diff:** no settle timer in `centre()`. If a smooth scroll started more than 100 ms late, that timer would have chosen the poster being left. Without it the flag stays set until the next touch, wheel or settled scroll.
- **Checks run + output:** check-config OK; check-assets OK; all tests pass (see commit).
- **Acceptance criteria met:** all, in headless Chrome 390×753 with touch emulation (CDP scroll gesture, then tap 0–1200 ms later, both directions, `navigator.share` stubbed). Old rail: shared "Can’t wait for" while another line was shown. New rail: the shown line or "almost ready", never another. Tap and arrow keys (incl. first → last) centre the poster; with reduced motion the rail jumps.

## Do-not-touch (next session)

- `--bar-pad`, `overscroll-behavior-y: none`, and `overflow: clip` on `#preview` (T-097, T-115 to T-118).

## Open questions / risks

- Not checked on a real iPhone or in Safari.
- A VoiceOver three-finger scroll right after a tap or arrow key sends no touch or wheel event: the line then follows when the rail stands still, as before.
- During a fast swipe each passed poster updates the preview and restarts the export (debounced); not measured on a slow phone.

## Suggested next step

- iPhone round by Felix (includes swipe, then "Save or share" at once).
