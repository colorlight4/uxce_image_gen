# Handoff 005 — M1 review (Opus)

- **Task IDs:** review of T-012…T-020 + T-044 (M1); no implementation this session
- **Goal:** Check M1 against PLAN.md "Done when", SPEC acceptance criteria, and the ARCHITECTURE.md
  render pipeline; decide the CSP/ajv question and the mask/background contract; update TASKS.md.
- **Model that did the work:** Opus (review session per PLAYBOOK)
- **Context files read:** handoffs/001–004, PLAN.md, SPEC.md, ARCHITECTURE.md, TASKS.md,
  docs/MAINTENANCE.md, all of src/, config/, scripts/, css/style.css, index.html, validate.yml,
  schema.json, mask PNGs (pixel-decoded), git history of src/.

## Result

- **Changed files (this session):** TASKS.md (T-045 added, T-028 re-scoped), PLAN.md (M1 items
  annotated), this handoff. No code touched, per the review instruction.
- **Checks run + output:**
  - `node scripts/check-config.mjs` → `OK: config is valid` (exit 0)
  - `node scripts/check-assets.mjs` → `OK: all 10 referenced asset files exist` (exit 0)
  - `node src/text-layout.test.mjs` → 17/17 passed
  - `node src/state.test.mjs` → passed
  - `node src/export.test.mjs` → passed, **but takes 60s wall-clock to exit** (the step-download
    revoke-timer setTimeout(60000) keeps the Node event loop alive; in a browser it's fine, in CI
    every test run pays a minute). See T-045.
  - `node --check` on all 15 modules → OK
  - Mask pixel audit (pure-Python PNG decode): transparent windows exactly match config photo boxes
    (portrait rows 0–999, square 0–819, story 250–1249); solid areas exactly `#FAF7F2` = the `paper`
    token; landscape/avatar fully transparent. Sizes match formats (portrait 1080×1350 etc.).

## M1 "Done when" verdict (PLAN.md)

| Item | Verdict |
|---|---|
| Config loads, validates in browser, banner on invalid config | **FAIL — real bug.** `#app` keeps `hidden` on the error path ([src/main.mjs:15-16](../src/main.mjs)): `showConfigBanner` fills `#app` but nothing unhides it; `#loading` also stays. Invalid config → page stuck on "Loading…". The success path does both (`app.hidden = false`; `#loading`.remove()). Latent since session 1; handoff 004's "config/banner confirmed good" only exercised the *valid* path. Fix: unhide + remove loading in the error branch too; add a regression test with a DOM stub. |
| Portrait preview: photo → mask → tagline → headline → logo at correct boxes | **PASS.** Render order verified in renderScene; mask windows match config photo boxes pixel-exactly; texts use config boxes; logo drawn contained. Browser-confirmed by Felix (handoff 004). |
| `?phase=live` swaps headline/image/taglines; hint shows | **PASS.** resolvePhase override unit-tested; chip rendered once at load when `phaseIsTest` (fine — `?phase=` is fixed per page load). Browser-confirmed. |
| Export 1080×1350 JPEG < 5MB, opens in Preview/Photos | **PASS.** exportBlob guards missing assets, wrong mime, > 5MB; browser-confirmed (handoff 004, after the state-store bug was fixed). |
| Handoff + TASKS.md updated | **PASS.** Handoffs 002–004 accurate and honest about untested paths; TASKS statuses were checked against the repo and two rows corrected this session. |

## Render pipeline vs ARCHITECTURE.md

- `buildScene (pure) → loadAssets (never rejects) → renderScene` — matches the documented design;
  preview (scaled transform) and export (identity) share `renderScene` → pixel-identical (SPEC R1.4). ✔
- Photo → mask → tagline → headline → logo draw order matches the documented pipeline. ✔
- **Deviation (docs vs code):** ARCHITECTURE.md:74 says "the overlap cross-check only applies to
  portrait/square/story" — **no overlap cross-check exists anywhere** (verified across all
  commits). The sentence describes something absent; handoff 001 says it was "intentionally
  skipped", so the sentence should be fixed, not the code (decide on a real overlap check in T-026
  when real boxes arrive).
- Missing vs ARCHITECTURE module list: `image-input.mjs`, `crop.mjs`, `share.mjs`,
  `in-app-browser.mjs`, `preview.html` do not exist yet — all are M2/M4/M5 tasks, consistent.
- resolveFeatures exists in state.mjs but is wired nowhere — fine, optional features are M3 (T-029).

## The three decisions requested

1. **CSP vs ajv (blocks T-036):** the bundle really does call `new Function` (1 occurrence,
   `ajv.compile` → generated validator). A CSP without `'unsafe-eval'` will make `compile` throw
   `EvalError`. In validate-config.mjs that throw is caught and reported as "schema itself is
   invalid: …" — so under a future strict CSP the app would show a **wrong, misleading banner**
   (config blamed for a CSP block), not crash. **Decision: don't ship `'unsafe-eval'`.** Options in
   order of preference: (a) make the caught-compile message mention "CSP may be blocking
   validation" when the error is an EvalError; (b) precompile the schema to a standalone validator
   (ajv-standalone) — adds a build-time artifact, conflicts with no-build unless committed
   generated code is acceptable; (c) drop browser validation entirely and rely on CI — loses the
   R4 banner acceptance criterion, rejected. M1 verdict: acceptable as-is; make T-036 do (a),
   consider (b) only if (a) proves insufficient in practice.
2. **Canvas background / mask contract:** renderScene fills the canvas with `colors.paper`, then
   draws the photo clipped to the photo box, then the mask full-canvas. Verified: the current
   placeholder masks are exactly `#FAF7F2` (the `paper` token) outside the window — visually
   seamless today. Is "mask opaque outside the photo" the right contract for real masks? **Yes,
   with one refinement:** the mask is drawn *over* the photo, so any area where the mask is not
   fully opaque shows the paper fill (outside the photo box) or the photo (inside the box, i.e. in
   the window) through. That is actually the desired behavior — semi-transparent scrims over the
   photo are legal per ARCHITECTURE.md, and outside the box a semi-transparent mask tints the
   paper rather than punching through to nothing. The load-bearing constraints are therefore:
   (a) mask size must equal format size; (b) the mask's transparent window must match
   `formats.<f>.photo` exactly (config documents this at schema.json "must match the mask's
   transparent area"); (c) `colors.paper` is the *fallback* background for whatever the mask does
   not cover — mask and paper fill must agree in color wherever the mask is meant to be solid, or
   the mismatch shows at mask edges. **Not documented in MAINTENANCE.md** (masks appear only in
   the new-year checklist) → T-045e adds a "Masks" section; T-045f adds a cheap IHDR
   dimension-vs-format check to the CI validator.
3. **TASKS.md vs repo:** was inconsistent in two places (both fixed this session): (a) T-028 said
   "resolvePhase auto mode + unit tests" as if unwritten — the auto logic exists since T-013; the
   task is now re-scoped to boundary tests + re-evaluation wiring; (b) no task captured the M1
   review findings → T-045 added. Everything else checks out: no code exists for T-021..T-044
   statuses, `preview.html` correctly absent, `fonts.mjs` exists but wiring exists too (main.mjs),
   no stray files.

## Findings list (severity, file:line, fix)

1. **HIGH — src/main.mjs:15-16** — Invalid-config banner can never be seen: `#app` keeps the
   `hidden` attribute on the error path and `#loading` never goes away. Fix: in the error branch,
   `app.hidden = false` and remove `#loading` before showing the banner (or move the banner outside
   `#app`).
2. **MED — scripts/validate-config.mjs:19-22** — `defaultFormat` is not schema-required and the
   cross-check only runs `if (c.defaultFormat)`. Verified: deleting the field passes validation,
   then the app crashes at load in `buildPreview` (`config.formats[undefined]` destructure throws,
   outside any try/catch) — page stuck on "Loading…" with green CI. A config-only-reachable crash
   (maintainer deletes the line in the web editor). Fix: one line in crossChecks — error when
   `defaultFormat` is absent.
3. **MED — scripts/validate-config.mjs:69-77** — Under a future CSP without `unsafe-eval`, a
   blocked `new Function` surfaces as "schema itself is invalid: EvalError …" — the maintainer
   would debug their config for a deployment problem. Fix: detect EvalError in the catch and add
   "…if this mentions eval/CSP, the Content-Security-Policy is blocking validation; this is not a
   config problem." (Part of the CSP decision below.)
4. **MED — docs/MAINTENANCE.md** — The mask/background contract is undocumented: maintainers must
   know (a) mask size must equal format size; (b) mask's transparent window must match
   `formats.<f>.photo` exactly; (c) outside the window the mask paints the visible surface;
   (d) `brand.colors.paper` is the fallback fill only. MAINTENANCE.md mentions masks only in the
   new-year checklist (lines 73-74). Fix: add a "Masks" section (T-045e).
5. **MED — scripts/check-assets.mjs (asset walk)** — No check that mask PNG dimensions match the
   format size — a constraint the render pipeline silently depends on (the mask is stretched
   full-canvas; a wrong-sized mask distorts). A maintainer uploading a wrong-sized mask ships
   broken visuals with green CI. Fix (T-045, cheap in pure Node): read IHDR width/height from each
   mask PNG and compare to `formats.<f>.width/height`.
6. **LOW — src/ui/step-download.mjs:19** — `setTimeout(..., 60000)` keeps the Node event loop
   alive for 60s in `src/export.test.mjs` (tests pass but each run takes a minute; CI would pay
   this per run). Fix: track and revoke the previous URL on the next click, or shorten/unref.
7. **LOW — config/schema.json:5** — Root description tells maintainers to "Run `npm run check`
   before committing" but the repo has no package.json and never will (ARCHITECTURE.md rejected
   npm; README says plain `node scripts/...`). GitHub web-editor hover shows this text — misleading
   for exactly the audience the schema serves. Fix: "Run `node scripts/check-config.mjs` before
   committing" (description text only, not a schema rule — but it edits the do-not-touch file, so
   bundle with T-045 with Felix's OK).
8. **LOW — ARCHITECTURE.md:74** — "the overlap cross-check only applies to portrait/square/story"
   describes a check that does not exist (verified across all commits; handoff 001 says it was
   intentionally skipped). Docs-only fix: reword to say overlap is not validated and boxes are the
   maintainer's responsibility until real Figma layouts arrive; decide on a real check in T-026.

## Verdict

M1 is **done with one real bug** (the invisible banner, finding 1) that belongs to the milestone's
first acceptance criterion. All other criteria verified by code review + tests + Felix's browser
checks. **M2 can start now**; T-045 (M1 fixes) can run as a short Sonnet session in parallel with
or before M2 session 1 — it touches only main.mjs, validate-config error copy, MAINTENANCE.md,
schema.json description text, and the test timer; no overlap with M2's image-input/crop modules.

## Suggested next step

1. Felix: run T-045 (Sonnet, short) — the prompt is in TASKS.md row T-045.
2. Then M2 session 1: T-021 (image-input) + T-023 (crop math), per PLAN.md and handoff 004.

## Open questions / risks

- The CSP decision (a) is my recommendation; (b) precompiled standalone validator would change the
  vendored-bundle approach and needs Felix's OK if chosen.
- Mask dimension/window cross-check (finding 4) needs a pure-Node PNG IHDR reader (~15 lines) —
  fits the "cheapest capable tool" principle; I scoped it into T-045 but it could also land in T-026.
- Felix's message said "My browser test results:" but the paste was cut off — nothing followed.
  Handoff 004 records his browser check as passed, so I proceeded on that basis; if those results
  contradict any finding above, they override this review.
