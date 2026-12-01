# Handoff 007 — image input + crop math

- **Task IDs:** T-021, T-023, milestone M2
- **Goal:** Upload decode/downscale module and pure pan/zoom math.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/006-m1-review-fixes.md, SPEC.md R5/R5b, ARCHITECTURE.md

## Result

- **Changed files:** src/image-input.mjs, src/image-input.test.mjs, src/crop.mjs, src/crop.test.mjs (all new), TASKS.md.
- **image-input:** `loadUpload(file)` → `createImageBitmap(..., {imageOrientation:'from-image'})`, canvas downscale to 4000px max edge, one retry at 2000px on failure. `fitEdge` is pure and tested.
- **crop:** `{scale>=1, x, y}`; scale is on top of cover fit, x/y = image-centre offset in box px. Exports `layout`, `clampCrop`, `panBy`, `zoomTo` (zoom about a point), MAX_SCALE 4.
- **Checks run:** crop + image-input tests pass; check-config OK; check-assets OK (10 files).
- **Not done / not wired:** render.mjs `drawCover` doesn't use the crop yet, no state field, no upload UI/drag-drop, no privacy note (R5b) — T-024/T-022 and the upload UI. Acceptance (EXIF-rotated 12MP photo) is not verified: no real browser test.

## Do-not-touch (next session)

- config/schema.json — not touched.

## Open questions / risks

- Crop semantics (scale multiplier over cover, offsets in photo-box px) are my choice; ARCHITECTURE only says `{scale, x, y}`. Offsets are in format-pixel space, so pointer deltas must be converted from preview CSS px.
- Retry path and canvas downscale are untested (need a browser). On retry the first bitmap isn't closed (minor leak).
- `loadUpload` throws raw decode errors; HEIC message is T-022.

## Suggested next step

- T-022 (HEIC message) and T-024 (pointer wiring + `drawCover` using crop + state field).
