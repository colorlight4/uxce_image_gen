# Handoff 021 — M4 summary: sharing complete (T-034)

- **Task IDs:** T-033, T-034, T-052(a)(b), T-054; M4 session 2
- **Model:** Sonnet (grid-crop.mjs by Haiku scaffolder, its test by Haiku test-writer; both reviewed)
- **Context read:** CLAUDE.md, handoffs 019/020, PLAN M4, SPEC R2/R6/R8/R10

## Result
- **Changed:** src/ui/step-download.mjs (fallback panel, `buildInAppNotice`, split status/alert, "Try again", heading "3. Share or download"), src/share.mjs (delayed revoke, injectable `later`), src/state.mjs (`applyPhaseTick`), src/main.mjs (ticker uses it + announces; notice prepended to #steps), src/ui/preview.mjs (missing-list diff, grid overlay + caption), src/grid-crop.mjs (+test), css/style.css (.btn-secondary, .url-box, .preview-caption), SPEC.md R2 line 36, tests: export, share, state, preview (new).
- **Checks:** check-config OK, check-assets OK (10 files), all 15 test files pass. export.mjs untouched (git diff clean); overlay lives only in preview.mjs. No schema change.
- **PLAN M4:** ticked fallback panel (unit-tested), pre-generated blob, handoff. Open (device): iOS share sheet, desktop download in 4 browsers.

## Decisions
- In-app: the whole step 3 is replaced by the panel (look/caption blocks skipped too, they only tweak a picture that can't be saved). Top notice links to `#open-in-browser`.
- Hints: Instagram "Open in external browser"; LinkedIn/Facebook "Open in browser". Wording mine.
- Copy failure: read-only URL input, shown, focused and selected, status says to copy by hand.
- Phase announce wording: "The event phase changed to <phase>. Taglines and headline were updated." (tested via `applyPhaseTick`).
- Revoke delay 30 s; default timer is unref'd so Node tests exit.
- Overlay: two dashed lines (dark under white) at the 3:4 rect edges, drawn after renderScene; caption shown on portrait only.
- SPEC R2 line 36 corrected: 3:4 grid trims the sides of a 4:5 post, so keep content horizontally centred (was "vertically centered").
- Share errors still only fall back to download (no retry), per scope.

## Device checklist
- iPhone: open the page from an Instagram DM link and a LinkedIn post. Top notice + panel show with the right hint. Copy link, paste in Safari, make a picture there.
- Desktop Chrome: force an export error (e.g. temporarily make export throw) → red card + "Try again" works, no empty red box afterwards.
- Portrait preview shows dashed lines; downloaded file doesn't. Square and story show none.
- VoiceOver: phase change announced once. Not testable with ?phase= (ticker skipped); wording is above.

## Open
- Facebook UA wording is untested on a device. Fixed `.btn-secondary` look not eyeballed in a browser.
