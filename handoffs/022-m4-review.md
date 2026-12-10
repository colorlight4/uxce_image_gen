# Handoff 022 — M4 review (Opus)

- **Task IDs:** review of T-031..T-034, T-052(a)(b), T-054; milestone M4; no implementation this session
- **Goal:** verify M4 against PLAN.md M4 and SPEC R2/R6/R8; decide M4 done / M5 start; file findings.
- **Model that did the work:** Sonnet sessions (handoffs 020/021; in-app-browser + grid-crop scaffolds by Haiku, reviewed there)
- **Context files read:** CLAUDE.md, handoffs 019/020/021, _TEMPLATE, PLAN.md, SPEC.md R2/R6/R8/R10,
  config/2027.json, src/share.mjs, src/in-app-browser.mjs, src/grid-crop.mjs, src/state.mjs, src/main.mjs,
  src/export.mjs, src/render.mjs, src/ui/step-download.mjs, src/ui/preview.mjs, src/ui/crop-control.mjs,
  src/ui/step-extras.mjs, src/ui/dom.mjs, src/a11y.mjs, css/style.css, index.html, all test files
  (share, in-app-browser, grid-crop, export, preview, state, main + the M1–M3 ones), git diffs of
  2ae55ec and 34e8f1e.

## Result

- **Changed files (this session):** handoffs/022 (this file), TASKS.md (T-055–T-057 added, T-052 note),
  PLAN.md (M4 items annotated). No code, config or schema touched.
- **Checks run + output:**
  - `node scripts/check-config.mjs` → `OK: config is valid` (exit 0)
  - `node scripts/check-config.mjs config/fixtures/all-features.json` → `OK: config is valid` (exit 0)
  - `node scripts/check-assets.mjs` → `OK: all 10 referenced asset files exist` (exit 0)
  - All 15 test files pass individually (caption, crop, export, format, grid-crop, image-input,
    in-app-browser, main, preview, share, state, step-details, step-extras, step-image, text-layout
    17/17) — no failures, no stalls.

## Verdict — PLAN.md M4 "Done when"

| Item | Verdict |
|---|---|
| Share sheet works on iOS Safari (real device) | **Open (device).** Logic verified: blob + File exist before the tap, tap awaits nothing before `share()`; the M4-specific code paths are sound. → T-057a |
| canShare false → download on desktop (4 browsers) | **Open (device).** Download path unit-tested (primary + secondary + programmatic anchor click); 4-browser pass → T-057b |
| In-app fallback panel (unit-tested; device open) | **Verified (logic).** Panel replaces step 3 entirely: no export, no share/download buttons, no Look/caption; copy-link with a shown+focused+selected read-only URL box on failure; notice links to `#open-in-browser`. Tested export.test.mjs:65-89. UA tokens hand-written → T-057c |
| Blob before the share tap | **Verified.** `createPreparer` rebuilds 400 ms after the last state change; File built at ready time; tap asserts `exportBlob` call count unchanged across the click (export.test.mjs:44-45). One latent race → T-055 |
| Handoff + TASKS updated | **Verified.** 020/021 accurate on every test cited (checked against the files); this review adds 022 + T-055–T-057 |

**M4: done** (all logic-level items verified; the two unticked items are device passes by design —
they are the M6 matrix). **M5: can start.**

## Verification notes per review question

**R6 user activation.** Verified: the click handler (step-download.mjs:98-109) does no rendering;
`shareOrDownload` is called synchronously with a pre-made `File`; blob + File are built in `onChange`
when the export finishes, never on tap. export.test.mjs:39-46 asserts the button state machine and
that the tap doesn't re-run the export. Stale-token logic: token check in `run()` (share.mjs:49)
correctly drops late renders — tested with interleaved resolvers (share.test.mjs:27-52). The known
weakness is the mid-share state change (T-055): the captured `r` goes stale and the fallback
`download()` closure runs on it — worst case is a download with the *pre-change* image or a
throw on a nulled result, not a silent failure; flagged MED because the phase ticker is a real
60 s timer that can fire during a share.

**Blob URL lifetime.** No unbounded leak: at most one pending revoke per replacement, each fires
after 30 s; a long crop drag produces a stream of `schedule()` calls that only ever drop the single
current result (share.mjs:36-39) — the token ensures only one `current` exists at a time, so at most
one 30 s timer is pending at any moment. A just-started download is safe: `download()` reads the URL
synchronously from the live result, and a revoke scheduled in the same tick still waits 30 s.
Unref'd default timer doesn't hold Node open (tests exit).

**Share fallbacks.** AbortError silent, other errors → download + message, canShare missing/throwing
→ download only: all tested (share.test.mjs:13-25, 6-11). Download-after-failed-share on iOS
without user activation: `nav.share()` itself is the activation consumer; if it rejects with a
non-Abort error, the programmatic `a.click()` runs in the same task chain as the user-initiated
call, which *usually* preserves activation in Safari, but the 60 s phase ticker firing mid-share
breaks that chain. **Expectation stated, not guessed at: on a clean failure (e.g. Web Share
disallowed) the fallback download likely works because it is still within the tap's task; on a
timer-interrupted share it likely does not.** Both paths move to the M6 device round (T-057a) —
do not "fix" speculatively before the device data.

**In-app detection.** Regexes are case-sensitive and match the real-world tokens: Instagram
`Instagram` (both platforms), Facebook `FBAN|FBAV` (iOS + Android incl. FB_IAB/FBAV), LinkedIn
`LinkedInApp`. Known limits, all "device check" (T-057c): Facebook **Messenger** (UA contains
FBAV inside `[FB_IAB/Messenger]`) and **Threads** (no FBAN/FBAV/Instagram token) — Messenger
matches (fine, it is also an in-app browser), Threads misses (arguably fine, Threads' browser can
save). LinkedIn on Android has used both `LinkedInApp` and plain in-app tokens historically.
Handoff 020's note "case-sensitive" is accurate; the tests cover iOS+Android forms for all three
apps plus three negatives.

**T-052 (a)(b)(c).** All three closed now — (a) `applyPhaseTick` announces once per change, tested
with three consecutive ticks (state.test.mjs:102-114); wording uses the raw phase key
("The event phase changed to live.") — readable enough, but "post" reads as jargon; Felix should
gauge it with VoiceOver (T-057d). (b) missing-list key diff, tested (preview.test.mjs:33-39). (c)
one channel: `role="status"` paragraph for results, `role="alert"` card hidden when empty, no
`announce()` import in the module — tested incl. "no empty error card" (export.test.mjs:91-108).

**T-054 overlay.** Drawn only in preview.mjs:48-61 (`drawGridCrop` after `renderScene`, transform
intact, `ctx.save/restore`), never imported by export or render; portrait-only, caption likewise
(preview.mjs:31-32, tested preview.test.mjs:36-45); geometry correct for all three shipped formats
(grid-crop.test.mjs: 1080×1350 trims 33.75 px per side, square 135, story trims top/bottom —
matches Instagram's actual grid behaviour). The 2 format-px line is ~0.6 CSS px on a phone: **needs
to scale to the display size** — filed as T-056 rather than fixed here (review-only session).

**A11y (R8).** `.btn`/`.btn-secondary` share `min-height/min-width: 44px` (style.css:23); `.url-box`
min-height 44 (style.css:25); focus-visible outline on `.btn` (style.css:27); `aria-label` on the
URL box (step-download.mjs:26). `.btn-secondary` = transparent bg + `color: var(--fg)` on `--bg`
= #141414 on #fff (and inverse in dark): contrast ≈ 16:1, AA-pass. Notice is `role="status"` +
link to the panel; panel reads as heading + two sentences + button. Remaining judgment calls
(device): heading text vs. steps 1/2 (the panel uses "Open in your browser" while steps use
"3. Share or download"), and the "••• menu at the top right" hint wording per app (T-057c/d).

**Test-vs-handoff accuracy.** 020/021 claims cross-checked file by file; every cited test exists and
asserts what is claimed (the export.test.mjs tap-count assert, the stale-token interleave, the
panel assertions, preview diff, applyPhaseTick). Handoff 019 (M3 review) listed a "config-loader"
test among the passing files that has never existed — carried over into 021's "15 test files"
count; the count is right (15 files) but 021's "all 15 pass" is true only with text-layout counted
once; noted for the record, no action (019 already flagged the 018 citation issue).

## Findings (severity, file:line)

1. **MED (latent race) — src/ui/step-download.mjs:98-109 (+ share.mjs:21)** — `const r = prep.get()`
   is captured before `await shareOrDownload`; a state change during the pending share frees the
   result, so the fallback `download()` runs on the stale `r` — wrong-image download or a TypeError
   on a nulled `prep.get()`. Not user-visible in normal flows (tap → instant share), reachable via
   the 60 s phase ticker or a crop drag landing in the window. → **T-055**
2. **LOW (a11y/visual) — src/ui/preview.mjs:52-57** — grid-crop lines are 2 format px ≈ 0.6 CSS px
   on a phone: under WCAG's 1px non-text guidance and likely hard to see. Should scale with the
   preview transform. → **T-056**
3. **LOW (device) — src/in-app-browser.mjs:2-13** — UA list is untested against real tokens
   (Messenger matches, Threads misses, LinkedIn Android variants); hint copy ("••• menu at the top
   right") is plausible but unverified per app. → **T-057c** (folded into the device round)

Points that looked like bugs and did not survive verification (so the next session doesn't re-chase
them): `onChange` clearing the message on every rebuild is intended (each new export resets the
result line); `secondary` "Download instead" hidden until a share-capable result exists is correct
(there is nothing to download *instead of*); the fallback panel skipping Look/caption is a documented
decision (handoff 021) — those controls only tweak a picture that can't be saved in-app; the caption
block's own clipboard fallback (step-extras.mjs:41) is pre-existing and correct.

## Do-not-touch (next session)

- config/schema.json, config/2027.json values, src/crop.mjs math, src/grid-crop.mjs geometry
  (correct as tested; T-056 touches only the line width in preview.mjs).

## Open questions / risks

- T-055 wording/fallback UX needs a decision if the device round shows iOS rejects
  post-activation downloads.
- Phase-announce wording ("live"/"post" raw keys) — Felix's call after hearing VoiceOver (T-057d).

## Suggested next step

1. M5 can start (T-035 preview.html, T-036 robots/favicon/CSP, T-037 deploy).
2. T-055/T-056 are small Sonnet sessions; T-057 rides the M6 device round (T-040).
