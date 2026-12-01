# Handoff 008 — crop wiring + M2 summary

- **Task IDs:** T-024, T-025, milestone M2
- **Goal:** Wire crop math to pointer/slider/keyboard and into the render path; summarize M2 state.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/007-m2-image-input-crop.md, SPEC.md R5/R8, ARCHITECTURE.md

## Result

- **Changed files:** src/ui/crop-control.mjs (new), src/render.mjs (`drawCover` uses `layout`; scene carries `crop`), src/state.mjs (`crop` in initial state), src/ui/step-image.mjs (crop resets on image change), src/ui/preview.mjs (exposes `canvas`), src/main.mjs, css/style.css (`touch-action: none`, slider, focus ring), TASKS.md.
- **Controls:** one-finger drag pans, two-finger pinch zooms about the midpoint, `<input type=range>` zoom slider (labelled), canvas focusable with arrows (pan) and +/- (zoom). Pointer deltas are scaled from CSS px to format px.
- **Checks run:** all src/*.test.mjs pass; check-config OK; check-assets OK (10 files).
- **Status:** T-024 = review (no browser test); T-025 done. T-021, T-023 done.
- **Acceptance (R5/R8):** not verified in a browser; keyboard-only run not performed.

## Do-not-touch (next session)

- config/schema.json — not touched, no change needed.

## Open questions / risks

- No upload UI exists yet (file input + drag-drop + privacy note on the upload step), and nothing feeds `loadUpload` bitmaps into render (`loadAssets` only loads URLs). Not covered by T-021..025 as written; needs a task. T-022 (HEIC message) still todo.
- Pointer wiring is untested on real iOS Safari/Android. Crop is only wired to the default format's photo box; per-format crop is an M3 question (offsets are in format px).
- Slider/keyboard/pinch updates are async (await image decode, cached) — a fast gesture may apply a frame late.
- Zoom changes aren't announced via the live region.

## Suggested next step

- Add a task for upload UI + feed uploaded bitmap into scene; do T-022; then manual iOS/Android test of the crop gestures.
