# Handoff 011 — M2 review (Opus)

- **Task IDs:** review of T-021…T-025, T-046 (M2); no implementation this session
- **Goal:** Judge M2 against PLAN.md "Done when", SPEC R5/R5b/R8 and the ARCHITECTURE.md render path;
  decide whether M2 is done and M3 can start.
- **Model that did the work:** Opus (review session per PLAYBOOK)
- **Context files read:** CLAUDE.md, handoffs/007–010, PLAN.md (M2), SPEC.md R5/R5b/R8, ARCHITECTURE.md,
  src/image-input.mjs, src/crop.mjs, src/ui/step-image.mjs, src/ui/crop-control.mjs, src/render.mjs,
  src/state.mjs, src/main.mjs, src/ui/preview.mjs, src/export.mjs, src/a11y.mjs, src/ui/dom.mjs,
  css/style.css, index.html, config/2027.json, all six *.test.mjs, git history.

## Result

- **Changed files (this session):** PLAN.md (M2 items ticked as device-verified, with the pinch
  caveat; the M1 banner item ticked — T-045 fixed it in b68cbbc, regression test green), TASKS.md
  (T-024/T-046 → done, T-047–T-050 added), this handoff. No code or config touched, per the review
  instruction.
- **Checks run + output:**
  - `node scripts/check-config.mjs` → `OK: config is valid` (exit 0)
  - `node scripts/check-assets.mjs` → `OK: all 10 referenced asset files exist` (exit 0)
  - `node src/crop.test.mjs` → passed; `src/export.test.mjs` → passed (fast again — T-045 timer fix
    holds); `src/image-input.test.mjs` → passed; `src/main.test.mjs` → passed; `src/state.test.mjs`
    → passed; `src/text-layout.test.mjs` → 17/17 passed.
  - The Haiku checks subagent stalled without reporting; checks were re-run in-session (same results).

## M2 "Done when" verdict (PLAN.md)

Felix's on-device checklist (his report: all items passed on desktop Chrome/Firefox/Safari and iPhone
Safari) covers every manual item, so all PLAN.md M2 items are now verified — each tick is marked
"verified by Felix on device". My code review adds one geometry caveat under the pan/pinch item,
filed as T-047.

| Item | Verdict |
|---|---|
| Upload via file input + drag-drop, desktop + iOS Safari | **PASS** — Felix on device (picker, drag-drop, keyboard). Code: real `<label for>` on a visually-hidden input; drag-over uses border + background + text change, not color alone. |
| EXIF-rotated portrait upright | **PASS** — Felix on device (real iPhone portrait photo). `createImageBitmap(file, { imageOrientation: 'from-image' })`. |
| Undecodable HEIC → clear message, no crash | **PASS** — Felix on device. Message selection pure + unit-tested; UI shows `err.message` and keeps the previous image. |
| Pan + pinch + slider + keyboard | **PASS with caveat** — Felix on device: all four adjust the crop, no gaps, page scrollable. Review: pinch anchor is box-vs-canvas-centre-offset wrong (T-047, MED); no gaps or crash, so the device pass stands. |
| Huge images ≤ 4000px silently | **PASS** — Felix on device (photo > 4000px). `fitEdge` downscale happens in `loadUpload` before any render call; never upscales; `fitEdge` unit-tested. |
| Handoff + TASKS updated | **PASS** — handoffs 007–010 accurate; TASKS statuses now reflect this review. |

## The six judgment points

1. **Preview and export use the identical crop, including with an uploaded image.** ✔
   `buildScene` puts `state.upload` in the scene and `crop` is shared state; `loadAssets` uses the
   upload bitmap instead of the photo file; preview (`buildPreview`) and export (`exportBlob`) both
   call the same `buildScene → loadAssets → renderScene` with the same state values. The only
   transform difference is canvas scale (preview scaled, export identity), and `renderScene` draws
   exclusively in format px. Export-after-upload verified on device by Felix.
2. **The photo window never shows gaps.** ✔ `clampCrop` clamps scale to [1, MAX_SCALE] and pan to the
   cover margin in both axes; `renderScene` additionally clips to the photo box. The `crop.test.mjs`
   "image always covers box" property holds for adversarial crops. Pinch clamping also prevents
   gaps mid-gesture (a fast frame may apply one update late, but never with a gap).
3. **The 4000px downscale happens before rendering.** ✔ `loadUpload` downscales via canvas before
   the bitmap is returned, and `step-image.handle` only `state.set({ upload })` after `loadUpload`
   resolves — render only ever sees the downscaled bitmap. The M1 organizer-photo path never
   needed this (assets are pre-sized) and is untouched.
4. **No upload error path stays silent.** ✔ Errors: the decode failure shows `err.message` in a
   step-local `aria-live="polite"` paragraph, which screen readers announce (live regions announce
   wherever they sit); the previous image stays. The gap is **success**: nothing is announced when
   an upload lands (radios uncheck visually; the preview canvas `aria-label` change is not
   announced), and the app's one announcement channel `announce()` is bypassed → T-050 (LOW). All
   other load failures already route to the error card / banner.
5. **Pointer, keyboard and slider meet R8.** ✔ with two caveats. Canvas is focusable (`tabIndex=0`)
   with visible focus, arrows pan by 20 CSS px (converted), +/− zoom, slider is a labelled native
   range with a 44px+ target; `touch-action: none` on the canvas plus page-scroll preservation
   confirmed on device. Drag-over is not color-only (border, background, text swap). Caveats: the
   pinch-anchor geometry is wrong but clamped (T-047), and the upload dropzone's focus ring is dead
   CSS (T-049) — invisible focus is the one R8 miss, undetectable by the on-device checklist
   (keyboard-only is M6).
6. **The upload path fits ARCHITECTURE.md.** ✔ Data flow (state → UI → renderScene on every
   change) and the one-render-path principle are intact; `drawCover` accepting `ImageBitmap` via
   `img.naturalWidth ?? img.width` is a minimal, sensible extension. One doc-vs-code drift, judged
   acceptable: ARCHITECTURE.md:47 says `image-input.mjs` handles "Organizer photos + upload", but
   organizer photos are loaded by `render.mjs loadImage` (and always were, M1). Not worth a doc
   task now; align the module comment when preview.html (T-035) reuses these loaders.

## Handoff 010 risks

- **Replaced bitmaps never `close()`d — confirmed (T-048, MED).** Every upload replacement
  (upload→upload, upload→organizer photo, phase default image change) overwrites `state.upload`
  without closing the old bitmap. A few large uploads on iOS Safari can exhaust the canvas memory
  budget; the browser reclaims on navigation only. Fix is a close-on-replace with a stubbed
  `close()` unit test.
- **Crop is default-format only — confirmed, and it matters for M3 (T-026/T-027 blocker).**
  `buildCropControl` hardcodes `config.formats[config.defaultFormat].photo`, and `buildScene`
  applies `state.crop` to whichever format is rendered. Once M3 switches formats live, the portrait
  crop values would silently mis-crop square/story (x/y are format px, and per-format photo boxes
  differ). M3 must either clamp per format (recompute via `clampCrop` per format on switch) or move
  crop into a per-format map in state. This is a design decision for T-026/T-027, not a bug today —
  flagged so M3 starts with it explicit.

## Findings list (severity, file:line)

1. **MED — src/ui/crop-control.mjs:53-55** — Pinch-zoom anchor uses the canvas-centre-relative
   midpoint, but `zoomTo` expects photo-box-centre-relative. For portrait (photo box y=0, h=1000;
   canvas 1350) the anchor is off by 175 format px (13% of height); for story it would be 210. Pinch
   zooms about the wrong point and can hit pan clamps early. Masked by clamping (no gap, no crash),
   so the device pass stands — the eye forgives a drifting anchor. Fix: subtract the box-centre
   offset; add a pure-function test (T-047).
2. **MED — src/ui/step-image.mjs:14,28** — Replaced upload bitmaps are never `close()`d: another
   upload or switching back to an organizer photo overwrites `state.upload` and orphans the bitmap
   (leak per upload, iOS Safari memory pressure; handoff 010 risk). Fix in T-048, together with the
   retry-path close below.
3. **MED — src/ui/step-image.mjs:38-40 + css/style.css:35** — The upload control has **no visible
   focus indicator**: `.dropzone:has(#upload-input:focus-visible)` can never match, because the
   file input is a *sibling* of the dropzone label, not a descendant (`:has()` with a bare compound
   matches descendants only; CSS has no preceding-sibling combinator), and the `sr-only` input is
   invisible when focused. Sighted keyboard users Tab to the dropzone and see nothing (SPEC R8
   "visible focus"; WCAG 2.4.7). This is the one R8 criterion the device checklist could not catch
   (it needs keyboard-only, which is M6). Fix: put the input inside the label (T-049).
4. **LOW — src/ui/step-image.mjs:27-28** — Upload **success** is announced nowhere (the step-local
   aria-live region only ever receives error text; clearing it is not announced), and the app's
   `announce()` channel is bypassed on both outcomes. Announce success/failure via `announce()`
   (T-050).
5. **LOW — src/render.mjs:49** — `buildScene` silently swaps in the upload for the organizer photo
   file; if a future variant renders both, the swap must be per-variant. Informational for T-029
   (variants), no action now.
6. **LOW — src/image-input.mjs:36-38** — Canvas-retry path (4000→2000px) recurses without closing
   the first bitmap on the failure path and is untested (no browser). Handoff 007 risk, unchanged;
   fold the `close()` into T-048 and leave the retry untested until a browser-reachable test exists.

## Verdict

M2 is **done** — all PLAN.md M2 items verified (Felix on device) and the review found no
milestone-blocking defect. Six findings, four tasked (T-047–T-050): the pinch anchor, the upload
focus ring and the bitmap close are the ones a user could notice; none breaks the flow, and all fit
one short fix session.
**M3 can start** — with the per-format-crop decision (above) made explicitly at the start of
T-026/T-027, since the current single `state.crop` in format px will not survive a live format
switch. T-047–T-050 can land as a short Sonnet session before or alongside M3 session 1.

## Suggested next step

1. Felix: run T-047 + T-048 + T-049 + T-050 (one Sonnet session; prompts are in the TASKS.md rows).
2. Then M3 session 1: T-026 (square + story in render, decide per-format crop) + T-027 (format
   switcher UI). Decide the per-format crop semantics before writing T-027 UI code.

## Open questions / risks

- Per-format crop semantics (clamp-per-format vs per-format crop state) is the M3 design decision
  that T-047's fix should keep easy — T-047 must not bake the default-format box deeper into
  crop-control.
- The stalled Haiku checks agent was abandoned; this session's re-run is authoritative.
