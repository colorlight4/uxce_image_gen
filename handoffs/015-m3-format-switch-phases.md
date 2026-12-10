# Handoff 015 — format switcher + live phase swap

- **Task IDs:** T-027, T-028, milestone M3 (session 2 of 3)
- **Goal:** users switch portrait/square/story with live preview; an open page moves to the next phase at liveStart/postStart without reload.
- **Model that did the work:** Sonnet (phase tests: Haiku test-writer, diff reviewed)
- **Context files read:** CLAUDE.md, handoff 014, state/main/preview/step-image

## Result

- **Changed files:** new src/ui/format-picker.mjs; src/state.mjs (`phasePatch`); src/main.mjs (picker above preview, 60 s + visibilitychange tick); css/style.css; src/state.test.mjs, src/format.test.mjs; TASKS.md (T-027, T-028 done).
- **Checks run:** check-config OK; check-assets OK (10 files); all test files pass.
- **Acceptance:** enabled-only labels ("Portrait 4:5", "Square 1:1", "Story 9:16"); export dimensions per switched format; crop round-trip (014 test) still passes; mocked clock across liveStart swaps phase/headline/tagline/image; resolvePhase boundaries ±1 ms. Not browser/device tested.

## Decisions

- Labels derived from id + reduced width:height (no `label` in schema, schema untouched).
- Selected state: bold + thicker border + "✓" prefix (not colour alone). Reuses `.choice-text` (44px min).
- `phasePatch` always resets `crops` and taglineIndex; swaps imageId only if on old default with no upload.
- Ticker only when mode is auto and no `?phase=`; timer is never cleared (page lifetime).
- Dropped a Haiku test pinning a TypeError for an unknown state phase (incidental behaviour).

## Do-not-touch (next session)

- config/schema.json, crop.mjs math.

## Open questions / risks

- Reset of crops on a phase swap also drops a user's crop even if their photo is kept; simplest option, revisit if it annoys.
- Picker/announce/VoiceOver untested on device.

## Suggested next step

- T-029 optional features.

## Manual checklist

- Desktop + iPhone: switch all three formats by keyboard (arrows/Tab) and touch; crop each, switch back, crops restored.
- Export story, open in iOS Photos (1080×1920).
- VoiceOver announces "Story format, 1080 by 1920".
- Phase swap: set `liveStart` to now+2 min in config/2027.json, keep page open, wait ≤ 1 min past it; headline/taglines/default image change. Revert config afterwards.
