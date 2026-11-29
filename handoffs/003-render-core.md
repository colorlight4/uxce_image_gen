# Handoff 003 — text layout, render core, preview

- **Task IDs:** T-014, T-015 (plus TASKS.md corrections), milestone M1 (session 2 of 3)
- **Goal:** Portrait preview renders photo → mask → tagline → headline → logo in the config boxes and updates on image/tagline change.
- **Model that did the work:** Sonnet (masks → scaffolder/Haiku, tests → test-writer/Haiku; both reviewed by Sonnet)
- **Context files read:** CLAUDE.md, handoffs/002, PLAN.md M1, SPEC R1/R2/R7/R7b/R8, ARCHITECTURE.md

## Result

- **Changed files:** src/text-layout.mjs (pure, new), src/text-layout.test.mjs (new), src/render.mjs (new),
  src/ui/preview.mjs (new), src/main.mjs (preview + loadFonts wiring), index.html (#notice, #preview), css/style.css,
  assets/2027/masks/*.png (full-size placeholders), TASKS.md.
- **TASKS.md fixes:** T-018, T-021, T-027, T-028 set back to `todo` (verified: no hint chip, no upload, no format switcher
  in src/; resolvePhase auto logic exists from T-013 but no committed tests). T-014, T-015 → `review`; only T-014/T-015 and these four rows changed.
- **Masks:** portrait/square/story are paper #FAF7F2 outside the photo box, transparent inside; landscape/avatar fully transparent.
  Pixel-checked by the scaffolder (inside/outside samples); sizes match config.
- **Design:** `buildScene(config, state)` (pure) → `loadAssets(scene)` (never rejects; returns `missing[]`) → `renderScene(ctx, scene, assets)`
  draws in format pixels, caller sets the ctx transform (preview: canvas.width/format.width; export later: 1).
  Preview is rAF-batched, stale async renders are dropped via a token, canvas pixel size = CSS width × devicePixelRatio, ResizeObserver re-renders.
  Missing asset → `.error-card` naming role + file; the rest still draws. Fonts: loadFonts not awaited; on failure a visible `.notice` + live announce, preview refreshes after load either way.
- **Checks run:** `node scripts/check-config.mjs` → OK; `node scripts/check-assets.mjs` → OK (10 files);
  `node src/text-layout.test.mjs` → 17/17 passed; `node --check` on render/preview/main OK; static server serves all new files (200).
- **Acceptance criteria met:** code complete, **NOT verified in a browser** (none available; canvas drawing, SVG logo decode, fonts untested by eye). Statuses are `review`.

## Decisions

- Format is `config.defaultFormat` (portrait); no format in state yet (T-027).
- Photo is centered cover-crop; pan/zoom comes in M2 (T-023/024).
- SVG logo: fetched as text and given width/height from its viewBox if missing, because Firefox reports 0×0 for viewBox-only SVGs.
- Text is clipped to its box; a text that cannot fit at min size is truncated with "…" and `fits:false` (not surfaced in UI).

## Do-not-touch (next session)

- config/schema.json and config/2027.json (untouched; no schema flags), scripts/vendor/ajv2020.bundle.mjs.

## Open questions / risks

- Not browser-tested: Felix's checklist below is the first real run. Font load in particular (FontFace) has never executed in a browser.
- text-layout: an extremely narrow box (narrower than "…") can still overflow by one glyph; over-wide single words are not hard-broken
  (marked `shortcut:` in code). Fine for current config.
- Image/mask cache is a Map of promises by URL and never evicted (small, fine for now).
- Preview canvas has no loading state; a slow photo shows the previous frame until the new one is ready.
- CSP vs ajv question from handoff 002 still open (M5/T-036).

## Suggested next step

- Session 3: T-018 (phase hint chip), T-019 (export + download), T-020 handoff, after fixing whatever the browser checklist finds.

## Follow-up: font asset was the wrong subset (found in browser check)

- **Finding:** `assets/2027/fonts/inter-bold.woff2` (10 KB) was a mostly-Cyrillic subset: 157 glyphs, 148 Cyrillic, no Latin
  lowercase, so canvas text fell back to a system font. `loadFonts` still reported success because the file loaded fine.
  Verified by parsing the WOFF2 `cmap` (throwaway script in /tmp, not committed): 41 distinct characters used in config/2027.json were missing.
- **Fix:** replaced under the same filename with `web/Inter-Bold.woff2` from rsms/inter v4.1 (115 KB, 2852 glyphs, OFL).
  Same cmap check: all Latin letters/digits, config text, Ä Ö Ü ä ö ü ß, ’ ‘ “ ” – — … · covered. config/2027.json unchanged.
  THIRD_PARTY_NOTICES.md updated (version, source, sha256 of the zip).
- **Risk:** `loadFonts` only proves the file loads, not that it covers the text. Not guarded in code (no glyph-coverage check in the app).
- **Corrected checklist step (replaces steps 5 and 8's "look" checks):** do not judge by eye.
  1. Network: `inter-bold.woff2` is ~115 KB (not ~10 KB), status 200.
  2. Console: `[...document.fonts].map(f => f.family + ' ' + f.weight + ' ' + f.status)` → must include `Inter 700 loaded`
     (`failed`, `error` or an empty list = font failure). Don't use `document.fonts.check()`; it returns true when no face matches.
  3. Visual cross-check: the canvas text should look different from the page's system-ui text (e.g. in the preview "t" and "1" shapes); only secondary to 1 and 2.
  4. Failure case: rename the font file; the console list shows no Inter and the visible font notice appears.
