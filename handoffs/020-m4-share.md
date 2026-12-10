# Handoff 020 — M4 session 1: share + in-app detection

- **Tasks:** T-031 (done), T-032 (done), T-052(c) (done); T-052(a)(b) untouched.
- **Goal:** iOS Safari tap on "Share image" opens the share sheet at once; elsewhere download works; nothing fails silently.
- **Changed:** src/share.mjs (new), src/ui/step-download.mjs (rewritten), src/export.test.mjs (adapted), src/share.test.mjs (new),
  src/in-app-browser.mjs + .test.mjs (Haiku; reviewed, not wired into UI). No config/schema change.
- **Checks:** check-config OK, check-assets OK (10 files), all 13 test files pass.

## Design
- `createPreparer` (share.mjs): `schedule()` bumps a token, drops the current blob (revokes its URL) and rebuilds 400 ms after the last
  call; results of older tokens are discarded. Triggered by state.subscribe, fontsReady and initially.
- Tap handlers do no rendering; test asserts `exportBlob` call count is unchanged across the tap (injected spy via `deps`).
- `shareMode(nav, file)` → share | download. Share: AbortError silent; other error → download + message.
- T-052(c): only the role=status/alert paragraph reports results; `announce()` removed from this step.

## Decisions
- Button label "Preparing image…" is NOT announced (it lives in the button only), to avoid noise on every crop drag.
- Successful or cancelled share shows no message.
- If the export errors, the error card shows and the button stays disabled until the next state change (no retry button).
- Blob URL is created when the blob is ready (cheap), revoked on replace. `File` is built at ready time too.
- Unused-for-now: `.btn-secondary` has no CSS rule (inherits .btn look); style it if wanted.
- Haiku's UA match is case-sensitive; Instagram wins over Facebook if both tokens appear. UA strings are hand-written, not device captures.

## Open / session 2
- T-033: wire detectInAppBrowser, fallback panel + copy link. Caption in share payload out of scope.

## Device checklist
- iOS Safari: share to Photos; share to an Instagram story; cancel the sheet → no message.
- Crop quickly, tap Share at once → "Preparing image…", then it works.
- Download works on desktop Chrome, Firefox, Safari, Edge.
- VoiceOver reads the result once.
