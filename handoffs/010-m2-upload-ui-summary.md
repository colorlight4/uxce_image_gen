# Handoff 010 — upload UI + M2 summary

- **Task IDs:** T-046 (review), T-025 (M2 summary; TASKS.md already said done after handoff 008, this is the real summary), milestone M2
- **Goal:** Upload UI (file input + drag-drop), upload fed into the render path, HEIC rejection test, M2 status.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs 008/009, PLAN.md M2, SPEC R5/R5b/R8

## Result

- **Changed files:** src/ui/step-image.mjs (file input + drop zone + aria-live error + privacy note), src/render.mjs (`scene.upload`; `loadAssets` uses the bitmap instead of the photo file; `drawCover` accepts ImageBitmap), src/ui/crop-control.mjs (size from upload, stale-guard), src/state.mjs (`upload: null`), css/style.css, src/image-input.test.mjs (HEIC/generic rejection via stubbed createImageBitmap), TASKS.md (T-046 added).
- **Behaviour:** upload → `state.upload` = bitmap, crop reset, radios unchecked; picking an organizer photo clears `upload`. Failed upload shows the message, keeps the previous image; the next success clears it. Drop zone is a `<label for>` on a visually-hidden file input (keyboard focus ring on the zone); drag-over changes border style, background and text, not color alone.
- **Checks:** all src/*.test.mjs pass; check-config OK; check-assets OK (10 files). config/schema.json not touched.

## M2 "Done when"

| Item | Status |
|---|---|
| Upload via file input + drag-drop, desktop + iOS Safari | Code done; **needs your browser + iPhone check** |
| EXIF-rotated portrait upright | Uses `imageOrientation: 'from-image'`; **needs real iPhone photo** |
| Undecodable HEIC → clear message, no crash | Message selection + rejection unit-tested; UI display **needs browser check** |
| Pan + pinch + slider + keyboard | Math unit-tested; wiring **needs browser/iPhone check** |
| Huge images ≤ 4000px | `fitEdge` unit-tested; real large photo **unchecked in browser** |
| Handoff + TASKS | Done |

## Do-not-touch

- config/schema.json.

## Open questions / risks

- Nothing was run in a browser. Export with an upload goes through the same scene path but is untested (EXIF stripped by canvas, expected).
- Uploaded bitmaps are never `close()`d when replaced (small leak per upload).
- Errors are not mirrored into the global live region; the local aria-live region handles it.
- Failed canvas retry path and crop is default-format only (from 008) unchanged.

## Suggested next step

- Felix runs the checklist below; then T-024 → done and M3.
