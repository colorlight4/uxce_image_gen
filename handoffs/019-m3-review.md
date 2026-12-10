# Handoff 019 — M3 review (Opus)

- **Task IDs:** review of T-026…T-030, milestone M3; no implementation this session
- **Goal:** verify M3 against PLAN.md "Done when" and SPEC R1/R2/R3/R8; decide M3 done / M4 start.
- **Model that did the work:** Opus (review session per PLAYBOOK)
- **Context files read:** CLAUDE.md, handoffs 014–018 (+005 for conventions, _TEMPLATE), PLAN.md,
  SPEC.md R1–R3, R8 (+R5/R6 where they touched), ARCHITECTURE.md, config/schema.json
  (featureToggles, variant, caption), config/2027.json, config/fixtures/all-features.json, all of
  src/ in scope (state, render, crop, export, main, a11y, dom, image-input, caption, ui/crop-control,
  ui/preview, ui/format-picker, ui/step-tagline, ui/step-details, ui/step-extras, ui/step-download,
  ui/step-image), css/style.css, index.html, scripts/validate-config.mjs, check-config.mjs,
  check-assets.mjs, all test files, CI workflow, git history (attribution of pre-existing items).

## Result

- **Changed files (this session):** handoffs/019 (this file), TASKS.md (T-051–T-054 added),
  PLAN.md (M3 items ticked with annotations). No code, config or schema touched.
- **Checks run + output** (run directly — the Haiku check runner wasn't available in this session):
  - `node scripts/check-config.mjs` → `OK: config is valid` (exit 0)
  - `node scripts/check-config.mjs config/fixtures/all-features.json` → `OK: config is valid` (exit 0)
  - `node scripts/check-assets.mjs` → `OK: all 10 referenced asset files exist` (exit 0)
  - All 12 test files pass (state, format, step-details, step-extras, step-image, crop, export,
    main, caption, image-input, text-layout 17/17, config-loader) — no failures, no stalls.

## PLAN.md M3 "Done when" verdict

| Item | Verdict |
|---|---|
| Square + story render/export; format switch re-renders live | **Verified (logic).** Per-format export dims tested (format.test.mjs:38-62); per-format crop store + round-trip tested (:20-35); preview re-renders via the state subscription on every `set` (preview.mjs:33). Visual/on-device pass open → T-051. |
| Story 250px safe zone | **Verified.** Enforced top+bottom by check-config (validate-config.mjs:44-49), tested in format.test.mjs:47-48, honored in render (no transform touches y). |
| `phase.mode: auto` resolves by date, mocked clock | **Verified.** resolvePhase boundaries ±1 ms incl. fixed modes and `?phase=` override (state.test.mjs:34-60); phasePatch swap semantics incl. two-phase jump (:62-87); ticker wiring (main.mjs:29-33) reviewed — untested (see finding 5). |
| Each optional feature on/off via config, UI appears/disappears | **Verified (logic).** All six behind `resolveFeatures` incl. per-phase overrides (step-details, step-extras, format tests; shipped-config all-off: no DOM, scene identical). The real-browser temporary-config-edit pass from the item's wording is open → T-051. |
| Handoff file + TASKS.md updated | **Verified.** 014–018 accurate except one claim (finding 5); this review adds 019 + rows. |

No item is "verified by Felix on device" yet — the device/browser pass (T-051) is the one
outstanding M3 procedural step.

## Scope judgments

**1. Per-format crops gap-free across switches, uploads, phase swaps; pinch uses the active box.**
Verified. `state.crops[formatId]` with `DEFAULT_CROP` (cover fit) as the gap-free default
(render.mjs:38,60); clampCrop guarantees cover on every edit (crop.test.mjs:29-34); crop-control
re-resolves format/box per gesture (crop-control.mjs:8,30) and drops updates on any
image/format change during decode (:29). Uploads and organizer-image picks reset all crops
(step-image.mjs:14,28; tested). Phase swap keeps crops when the photo is kept, resets them only
with the image swap (state.mjs:44-52; state.test.mjs:62-87) — the documented intent. Pinch
anchor uses the active format's photo box via `pinchAnchor` (crop-control.mjs:55, crop.mjs:31-34).

**2. Preview and export pixel-identical, every format and variant.** Verified as one render path:
both call `buildScene → loadAssets → renderScene`; export at identity transform, preview scaled
uniformly (preview.mjs:25, export.mjs:15). Variant color/mask overrides live in buildScene
(render.mjs:52-63), so preview and export cannot diverge. (Preview is a downscale of the same
scene at CSS×dpr resolution — per ARCHITECTURE that is the intended meaning of identical.)

**3. Phase swap at boundaries + keeps what it should.** Verified. Boundaries inclusive at
liveStart/postStart (±1 ms tested); `?phase=` override wins and flags `phaseIsTest`; fixed modes
ignore the clock. Keeps: photo (upload, or non-default organizer pick), texts, variant, per-format
crops when the photo is kept. Resets: taglineIndex (radio set changes), image+crops only when the
user was on the old default. Ticker only runs in auto mode without a test override; a stale open
page jumps two phases in one tick (tested).

**4. R1 "all features off → no optional input anywhere."** Compliant. Details: `[]`, nothing in
the DOM (step-details.mjs:11); no "Write your own" radio (step-tagline.mjs:18); Look and caption
are empty + `hidden` containers (step-extras.mjs), with the `[hidden]` CSS rule added
(style.css:54) so the flex display doesn't leak them — verified in step-extras.test.mjs:71-75
(zero descendant nodes, scene colors identical to base). Scene ignores typed texts when features
are off (format.test.mjs:91-105). No closed bitmap is drawn: state.set closes the replaced upload
only after diffing (state.mjs:24-28), crop-control drops stale updates (crop-control.mjs:29), and
preview drops draws whose bitmap was replaced (preview.mjs:19). One narrow pre-existing race
(M2): replacing an upload during an in-flight export can make the export's `renderScene` throw on
a just-closed bitmap — it surfaces as the step-3 error card (never silent); accepted residual.

**5. R8 across the new controls.** Mostly solid: labels (fieldset+legend "Format"/"Look", label
wrapping or `for` on every input, aria-label on the custom-tagline input and the zoom slider);
≥44px targets (`.choice-text`, `.btn`, inputs/textareas min-height 44px); focus visible
(:focus-visible outline incl. textareas, slider, canvas); selection not colour-alone (✓ prefix
+ bold + thicker border). Format switches announce themselves (format-picker.mjs:22). Gaps →
findings 1–3 (phase swap announces nothing; identical missing-asset alerts re-announce on every
redraw; export result announced twice via role=status + announce()).

**6. Story safe zone + fixture vs real layout (what M7/assets must design).** Safe zone holds for
every shipped and fixture box (checker + tests). But the fixture boxes are validity-only, not
design: name/role/sessionTitle sit at y=30 *inside the photo window* (ink text directly on the
photo in portrait/square), and in story the fixture sessionTitle box (x696–1016, y1580–1630)
**overlaps the logo box** (x820–1016, y1550–1630) — with all features on, story would draw text
over the logo. No overlap check exists (deferred since the M1 review). → T-053.

## Findings list (severity, file:line)

1. **LOW (a11y, spec gap) — src/main.mjs:30-32** — the live phase swap announces nothing. It is
   the biggest silent state change in the app (headline/taglines/image all change); the format
   picker announces for comparison. The R8 live region exists (`#live`) and is used by every
   other async outcome. Fix: in the ticker, announce a short line after a swap (e.g. "Live phase
   started — taglines updated."). Wording is a judgment call → T-052.
2. **LOW (a11y) — src/ui/preview.mjs:28-29** — while an asset is missing, every state change
   (each crop drag, format switch, resize) rebuilds the `role="alert"` error cards and screen
   readers re-announce the identical error repeatedly. Fix: diff the missing list and skip
   `replaceChildren` when unchanged (same touch can drop the duplicated `aspectRatio` set at
   preview.mjs:16/20). → T-052.
3. **LOW (pre-existing since M1) — src/ui/step-download.mjs:14-15,23,29** — export announces
   "Done (…KB)…" twice: once via the `role="status"` message, once via `announce()` into `#live`
   (both polite). Pick one channel; T-031 rewrites this step anyway → fold into T-031 or T-052.
4. **LOW (M7 prep) — config/fixtures/all-features.json (story sessionTitle vs logo; y=30 boxes)** —
   fixture box overlap/inside-window placements above. Real design (T-041) must place
   name/role/sessionTitle per format, and an overlap check in crossChecks would catch this class
   before it ships. → T-053.
5. **LOW (handoff accuracy) — handoffs/018 (and 015)** — both cite "src/main.test.mjs (live
   swap)" as verification. main.test.mjs has only ever contained the M1 banner regression test
   (git log: last touched b68cbbc); no live-swap/ticker test exists. The logic is covered by
   state.test.mjs, but the ticker wiring is review-verified only. Docs correction, no code task;
   a ticker test would need an app-bootstrap harness — not worth it for 4 lines.
6. **SCOPE GAP — SPEC.md:36 (R2)** — "Instagram grid crops to 3:4 … the preview shows the grid
   crop" is implemented nowhere and tracked by no task in TASKS.md. Needs Felix's scope call:
   dashed 3:4 overlay on the portrait preview, or strike from SPEC. → T-054.

No HIGH or MED findings this time. Points that looked like bugs during the review and did not
survive verification (documented so the next session doesn't re-chase them): phasePatch crop
reset is correctly tied to the image swap (state.mjs:50); the step-tagline change listener is
already guarded by `e.target.name === 'tagline'` (step-tagline.mjs:31); the story safe-zone check
covers top *and* bottom (validate-config.mjs:47) and the schema description already says both.

## Do-not-touch (next session)

- config/schema.json (never changed in M3; T-053 may touch descriptions only with Felix's OK),
  crop.mjs math, config/2027.json shipped values.

## Open questions / risks

- T-051 (device pass) blocks real-world M3 sign-off, not M4 — placeholder assets mean visual
  quality is deferred to M7 regardless.
- T-052's announcement wording ("live started" etc.) and T-054's keep-or-cut are Felix calls.

## Suggested next step

1. M4 session 1 (T-031 share) can start now; run T-052 alongside or first (it shares
   step-download.mjs with T-031, everything else is disjoint).
2. Felix: T-051 device pass using the checklists in handoffs 015/016/017; decide T-054.

## Verdict

**M3: done.** All five PLAN items verified at the logic level (tests + review), findings are all
LOW and filed as rows; the one outstanding procedural step is the on-device/browser pass (T-051),
which M6's device round largely covers. **M4: can start.**
