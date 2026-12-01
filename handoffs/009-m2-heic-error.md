# Handoff 009 — HEIC decode error message

- **Task IDs:** T-022, milestone M2
- **Goal:** Turn raw decode failures in `loadUpload` into user-facing messages (HEIC hint or generic).
- **Model that did the work:** Haiku
- **Context files read:** CLAUDE.md, handoffs/001-setup-and-spec.md, handoffs/007-m2-image-input-crop.md, handoffs/008-m2-crop-wiring.md, SPEC.md R5, ARCHITECTURE.md (HEIC row)

## Result

- **Changed files:** src/image-input.mjs (`HEIC_MESSAGE`, `GENERIC_MESSAGE`, pure `decodeErrorMessage(file)`, `loadUpload` wraps the first `createImageBitmap` call and throws `Error` with `{ cause }`), src/image-input.test.mjs (message-selection asserts), TASKS.md (T-022 → done), handoffs/009-m2-heic-error.md (new).
- **Message selection:** HEIC/HEIF when MIME type starts with `image/heic` or `image/heif`, or the name ends in `.heic`/`.heif` (case-insensitive). Everything else gets the generic message.
- **Checks run + output:**
  - `node src/image-input.test.mjs` → "image-input tests passed" (exit 0)
  - `node scripts/check-config.mjs` → "OK: config is valid" (exit 0)
  - `node scripts/check-assets.mjs` → "OK: all 10 referenced asset files exist" (exit 0)
- **Acceptance criteria met:** SPEC R5 HEIC message with "Open in Safari" hint (text only). PLAN M2 "Undecodable HEIC shows the clear error message, no crash": text exists, but nothing displays it yet.

## Do-not-touch (next session)

- config/schema.json — not touched.

## Open questions / risks

- No upload UI exists, so the error message is not shown to users yet. The upload UI task must render `err.message` in the step and must not feed a failed load into render.
- The `loadUpload` throw path is not unit-tested (needs a stubbed `createImageBitmap` or a browser). Only the pure message selection is covered.
- Canvas-retry path and the leaked first bitmap on retry (from handoff 007) are unchanged.
- iOS 16 (no HEIC decode) and iOS 17+ with a corrupt HEIC both get the same HEIC message; no way to tell them apart from the decode error.

## Suggested next step

- Add the upload UI task (file input, drag-drop, privacy note, render of the error text), then T-024 browser test on iOS Safari.
