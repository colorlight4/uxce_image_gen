# Handoff 004 — phase hint, export, M1 summary

- **Task IDs:** T-018, T-019, T-020, milestone M1 (session 3 of 3)
- **Goal:** `?phase=` hint chip, portrait JPEG export + download button, M1 "Done when" audit.
- **Model that did the work:** Sonnet
- **Context files read:** CLAUDE.md, handoffs/001–003, PLAN.md M1, SPEC R1/R2/R3/R6/R8, ARCHITECTURE.md

## Result

- **Changed files:** src/export.mjs (new), src/ui/step-download.mjs (new), src/state.test.mjs (new), src/main.mjs,
  index.html (#phase-hint), css/style.css, TASKS.md (T-018, T-019, T-020 only).
- **T-018:** the swap itself already existed (state + buildScene + tagline step read `state.phase`). Added only the chip
  `phase: <phase> (test)`, rendered once at load when `state.phaseIsTest`. Own container (#phase-hint) so the font notice cannot wipe it.
- **T-019:** `exportBlob(config, state)` = buildScene → loadAssets → renderScene on a 1080×1350 canvas (identity transform),
  `toBlob(mimeType, quality)` from `formats.portrait.export`. Errors (missing asset, unsupported type, > 5 MB) are thrown and shown in
  a role=alert card. The button awaits the font promise first. Download via object-URL anchor `uxcamp-europe-sharepic.jpg`.
- **Checks run:** check-config → OK; check-assets → OK (10 files); `node src/text-layout.test.mjs` 17/17; `node src/state.test.mjs` passed
  (all three phases swap headline/tagline/default image; no chip for no/bogus param); `node --check` on new modules OK; static server serves them (200).
  **None of this ran in a browser.**
- **Schema:** config/schema.json NOT modified. No flags.

## M1 "Done when" audit (PLAN.md)

| Item | Status |
|---|---|
| Loads config, validates in browser, banner on invalid config | Node-verified only (handoff 002, fetch shim). **Needs browser check** (temporary local edit). |
| Portrait preview: photo → mask → tagline → headline → logo at correct boxes | Code complete. **Needs browser check** (nothing visually verified yet). |
| `?phase=live` swaps headline/image/taglines; hint shows | Logic unit-tested in Node. Chip + live DOM **need browser check**. Note: placeholder headline is identical in all phases, so only image + taglines visibly change. |
| Export 1080×1350 JPEG < 5MB, opens in Preview/Photos | Code complete. **Needs browser check** (dimensions, size, opens). |
| Handoff + TASKS.md updated | Done. |

Statuses stay `review` / T-018, T-019 set to `review`, T-020 `done` (this handoff). M1 is not verified until the browser checklist passes.

## Do-not-touch (next session)

- config/schema.json, config/2027.json, scripts/vendor/ajv2020.bundle.mjs.

## Open questions / risks

- Export only handles the default format (portrait); format switching is M3. Share sheet is M4.
- Export uses a fresh canvas per click (no pre-generated blob); M4/T-031 needs the blob before the tap.
- The chip is set once at load (no live update); fine since `?phase=` is fixed per page load.
- iOS Safari: programmatic anchor click for download may open the image in a tab instead of saving; acceptable until M4's fallback.
- CSP vs ajv `new Function` (T-036) still open.
- No glyph-coverage check for fonts (handoff 003) still open.

## Suggested next step

- Felix runs the browser checklist; fix findings; then M2 (T-021 image upload).

## Bug found in browser check: Download threw "reading 'taglines'"

- **Cause:** `step-download.mjs` passed the state *store* to `exportBlob()`, but `buildScene()` needs the values (`state.get()`).
  `state.phase` was undefined → `config.phases[undefined].taglines` threw. My session-3 Node checks never ran the click handler, so it slipped through.
- **Fix:** handler now calls `exportBlob(config, state.get())`; the parameter in `export.mjs` is renamed `stateValues` with a comment.
- **Same mix-up elsewhere?** Grepped every `buildScene`/`exportBlob`/`state.<field>` use: preview.mjs already passes `state.get()`; tests pass values. No other instance.
- **Regression test:** `src/export.test.mjs` (no dependencies) drives the real `buildDownloadStep` click handler with minimal DOM/Image/canvas stubs
  and asserts no error card, the download anchor was clicked, and the "Done" message. Confirmed it fails with the exact browser error before the fix and passes after.
  Limit: stubs, so it proves the data flow, not real canvas output.
- **Status:** Felix confirmed the download works in the browser; T-019 → `done`. T-018 stays `review` (chip not yet confirmed).

## Browser check result

Felix ran the browser checklist: config/banner, preview, fonts, `?phase=` chip + swap, export all confirmed good. All M1 "Done when" items verified; T-012..T-019 and T-044 set to `done`. M1 complete.
