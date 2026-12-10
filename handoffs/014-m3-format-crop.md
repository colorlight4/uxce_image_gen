# Handoff 014 — per-format crop + T-026

- **Task IDs:** T-026, milestone M3 (session 1 of 3)
- **Goal:** every enabled format renders and exports with its own gap-free crop, ready for T-027's switcher.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs 011/012/013, state/render/crop-control/preview/export/step-image, SPEC R2

## Result

- **Changed files:** src/state.mjs, src/render.mjs, src/export.mjs, src/ui/preview.mjs, src/ui/crop-control.mjs,
  src/ui/step-image.mjs, new src/format.test.mjs, src/step-image.test.mjs, TASKS.md.
- **Checks run:** check-config OK; check-assets OK (10 files); all 8 test files pass.
- **Acceptance:** crop round-trip portrait→story→portrait, fresh story crop covers box, upload resets crops,
  per-format export dimensions (R2), story boxes in [250, 1670] — all tested. Schema and config untouched.

## Decisions

- `state.format` (init `config.defaultFormat`) and `state.crops` (`{formatId: {scale,x,y}}`, init `{}`). `buildScene`/`exportBlob` default their format arg to `state.format`.
- Missing entry → `DEFAULT_CROP` (exported from render.mjs). Not clamped at read: scale 1 / 0,0 is the cover fit and always gap-free; clamping needs image size, and happens on the first edit via `clampCrop` inside crop.mjs math.
- crop-control resolves format/box per gesture; `update` drops a result if the format changed during image decoding (same guard as image/upload).
- Preview sets `aspect-ratio` from the scene's format on every draw; a draw whose upload bitmap is no longer `state.get().upload` returns early (the replacing `set` already scheduled a redraw).
- T-026: portrait/square/story config needed no changes; all boxes are inside their formats, story boxes within [250, 1670].

## Do-not-touch (next session)

- config/schema.json; crop.mjs math.

## Open questions / risks

- Mask PNG transparent window vs `formats.<f>.photo` for square/story not verified (no image tooling here; check-assets checks size only). Placeholder masks anyway.
- Not tested on a device (checklist in reply).

## Suggested next step

- T-027 format switcher (radiogroup) → `state.set({ format })`.
