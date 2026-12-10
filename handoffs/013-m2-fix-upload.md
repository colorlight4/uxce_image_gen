# Handoff 013 — M2 fix: upload memory, focus ring, announcements

- **Task IDs:** T-048, T-049, T-050, milestone M2 (fixes, session 2 of 2)
- **Goal:** Uploads release memory, the upload control shows keyboard focus, both outcomes are announced.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/011 (findings 2, 3, 4, 6), 012, step-image, state, image-input, a11y, css/style.css

## Result

- **Changed files:** src/state.mjs, src/image-input.mjs, src/ui/step-image.mjs, css/style.css, src/state.test.mjs,
  src/image-input.test.mjs, new src/step-image.test.mjs, TASKS.md.
- **Checks run + output:** check-config → OK; check-assets → OK (10 files); all seven `src/*.test.mjs` pass.
- **Acceptance criteria met:** close test counts exactly one close per replacement (upload→upload,
  upload→organizer, unrelated/imageId-only change = 0); input asserted a descendant of `.dropzone`;
  announce test covers success + failure; retry-path close tested. Schema untouched.

## Decisions

- Close lives in `createState.set` (one place covers every replacement path, incl. a future phase change)
  rather than in step-image. It closes only the old bitmap and never the one now in state.
- Residual risk: a render already awaiting `loadAssets` with the old bitmap could draw it after close
  (InvalidStateError, unhandled in that async draw); the next rAF draw uses the new state. Not guarded.
- Focus ring: colour unchanged (`--focus` #0b57d0 on #fff ≈ 6.5:1, #8ab4f8 on #141414 ≈ 8:1, both ≥ 3:1).
  Added `position: relative` to `.dropzone` so the sr-only input anchors in the label (no scroll jump on focus).
- Error `<p>` lost its `aria-live` (kept visible) so `announce()` is the only reader → no double read.

## Do-not-touch (next session)

- config/schema.json; crop/pinch code.

## Open questions / risks

- Not verified on a device (checklist below). The `:has()` rule is asserted structurally, not in a real browser.
- 4000→2000 retry path still only tested with stubs.

## Suggested next step

- M3 session 1 (T-026/T-027), deciding per-format crop first.
