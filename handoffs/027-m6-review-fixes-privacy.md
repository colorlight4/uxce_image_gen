# Handoff 027 — M6 review fixes + privacy audit

- **Task IDs:** T-058, T-059, T-060, T-061, T-039 (milestone M6, session 1 of 4)
- **Goal:** Clear the M5 review findings and run the SPEC R9/R5b privacy audit.
- **Model that did the work:** Sonnet (no Haiku delegation: the edits and grep were quicker inline)
- **Context files read:** CLAUDE.md, handoffs/026, SPEC R9/R5b, src/ui/preview.mjs, src/preview-page.mjs, scripts/build-validator.mjs

## Result

- **Changed files:** src/grid-crop.mjs (+`gridCropScale`), src/grid-crop.test.mjs, src/ui/preview.mjs, src/preview-page.mjs, scripts/build-validator.mjs, scripts/vendor/config-validator.mjs, index.html, preview.html, TASKS.md
- **T-058:** `s = gridCropScale(format.width, cssW)` = format.width / cssW (1 if cssW falsy). lineWidth 2·s × k (canvas.width/format.width) = 2·canvas.width/cssW device px = 2 CSS px. Pure helper put in grid-crop.mjs so the test needs no DOM; test covers cssW 360/540/1080 × dpr 1/2/3 and the cssW=0 fallback.
- **T-061:** placeholder uses OffscreenCanvas if available, else a 800×800 `<canvas>`.
- **T-060:** fixed tmp dir `cfgval-build` (rm'd first), esbuild path comment stripped, header command pinned to ajv@8.20.0 ajv-formats@3.0.1 esbuild@0.28.2. Two consecutive builds: both sha256 `b3a3f36750cc49173cdc11c39649451dc04a60c5e707be9b4d4f0a7206c41132`. Vendor diff (the only change; schema hash line and code unchanged):
  ```
  @@ -237,7 +237,6 @@ var require_formats = __commonJS({
   });
  -// ../../var/folders/26/23m2x0fd4txf7k7k2frm7cd80000gn/T/cfgval-L1nSfW/in.mjs
   var validate = validate20;
  ```
- **T-059:** `data:` dropped from img-src in index.html:6 and preview.html:6. `grep -n "data:" index.html preview.html` → no hits.
- **Checks run + output tail:**
  ```
  node scripts/check-config.mjs → OK: config is valid
  node scripts/check-assets.mjs → OK: all 10 referenced asset files exist
  for f in src/*.test.mjs … → all pass (grid-crop tests passed incl. T-058; validator tests passed); TESTS_OK
  ```

## R9 / R5b audit (T-039)

Scope: index.html, preview.html, css/, src/ (no tests), scripts/validate-config.mjs, scripts/vendor/, config/.

| Hit | File:line | Verdict |
|---|---|---|
| `https://json-schema.org/draft/2020-12/schema` | config/schema.json:2, vendor/config-validator.mjs:242 | OK: JSON Schema identifier string, never fetched (validator is precompiled) |
| rfc/github/stackoverflow URLs | vendor/config-validator.mjs:47-105 | OK: comments in ajv-formats |
| absolute URLs / `//` / `@import` / `url(` in css, html, src, config/2027.json | — | none |
| `new FontFace(…, url(${file}))` | src/fonts.mjs:8 | OK: file from config, `assets/<year>/…` (schema filePath pattern forbids absolute URLs), same origin |
| `fetch(path)` | src/config-loader.mjs:8 | OK: config + schema, same origin |
| `fetch(url)` | src/render.mjs:13 | OK: SVG logo from config assets path, same origin; result goes to blob: URL |
| `navigator.share({files})` / `canShare` | src/share.mjs:6,16 | OK: OS share sheet with the user's own export; no network from the page |
| `clipboard.writeText` | src/ui/step-download.mjs:32 (page URL), src/ui/step-extras.mjs:40 (caption) | OK: local clipboard |
| `createObjectURL` | src/share.mjs:51, src/render.mjs:18 | OK: blob: only |
| XMLHttpRequest / sendBeacon / WebSocket / EventSource | — | none |
| localStorage / sessionStorage / IndexedDB / cookie | — | none |
| `<a download href=blob:>` | src/ui/step-download.mjs:99 | OK: local download |
| `location.search` (read `?phase=`) | src/main.mjs:24 | OK: read-only |

**R5b — upload never leaves the device:** `loadUpload(file)` → `createImageBitmap(file)` (src/image-input.mjs:23), optional downscale via canvas → ImageBitmap (l.30-32); drawn by renderScene; exported by `canvas.toBlob` (src/export.mjs:17) → `File([blob])` (step-download.mjs:86) → `navigator.share`/blob download. No code path posts it (no fetch/XHR/beacon takes it; the only fetches are config and assets).

**Result: no external requests.** CSP `connect-src 'self'` also matches the only fetches.

## Decisions

- Put `gridCropScale` in grid-crop.mjs (pure, already tested) instead of exporting drawGridCrop (DOM-bound).
- Regex that strips esbuild's comment matches only the `// …in.mjs` line.
- No findings needed new T-062+ rows.

## Do-not-touch (next session)

- config/schema.json (untouched; the vendor hash line is unchanged).

## Open questions / risks

- Not browser-verified here: overlay width on dpr-1/Retina/iPhone, and CSP console after the img-src change (see checklist in the reply).
- CSP check is by code reading only; the in-app-browser case is unverified.

## Suggested next step

- Session 2: T-038 a11y audit.
