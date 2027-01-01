# ARCHITECTURE — UXcamp Europe 2027 share image generator

## Principles

1. **No build step.** HTML + CSS + vanilla JS ES modules, served as-is from GitHub Pages.
2. **Config-only maintenance.** Everything a maintainer changes lives in `config/<year>.json` and
   `assets/<year>/`. Code changes are only for bugs and new capabilities.
3. **One render path.** Preview and export use the same `renderScene()` on a canvas — pixel-identical.
4. **Cheapest capable tool per job.** ajv (vendored, 146KB) validates config in CI and browser;
   everything else is hand-rolled.

## Stack (decided)

- **HTML/CSS/vanilla JS (ES modules)** — no framework, no bundler, no TypeScript.
  `index.html` is the app; `preview.html` the maintainer preview; `scripts/check-config.mjs` the CI
  validator. No `package.json` needed to run the site; the repo has none (CI uses plain node).

- **Canvas 2D** as the only rendering engine. `renderScene(ctx, scene)` draws photo → mask →
  texts → logo at full resolution; the preview is the same call scaled into a smaller canvas.

- **ajv 2020-12 (vendored ESM bundle)** for config validation in both CI and the browser.
  Alternative considered: a hand-rolled validator (~150 lines) — rejected because the schema
  already encodes the rules and the error messages ajv emits (field paths) are exactly what
  maintainers need. Vendoring (esbuild bundle of ajv+formats) avoids npm install in CI and keeps
  the browser side zero-dependency; the bundle is committed at `scripts/vendor/config-validator.mjs (precompiled)`.

## Module structure

```
index.html              The app (three-step flow)
preview.html            Maintainer preview: format × phase × image grid
boot.mjs               Loads css + the app from v/<build id>/ (one deploy = one folder, T-085); local: unversioned
boot.css               First paint only: page colours + loading state, linked before the real css arrives (T-092)
config/
  active.json           Pointer: { "config": "config/2027.json" }
  2027.json             The year config (the only file maintainers edit)
  schema.json           JSON Schema 2020-12, every field described
assets/2027/            Photos, masks, logo, fonts for 2027
scripts/
  check-config.mjs      CI + browser validator (schema + cross-checks)
  check-assets.mjs      CI: referenced files exist; orphan warning
  vendor/ajv2020.bundle.mjs
src/
  main.mjs              Bootstrap: load config, validate, build UI, wire events
  config-loader.mjs     fetch config/active.json → year config → validate (build-id.json → ?v= on every file, see T-078)
  state.mjs             App state (phase, format, image, crop, features), pub/sub
  year.mjs              Fills year, date line, {yy} hashtags and switch times from event.startDate/endDate (pure)
  theme.mjs             brand.colors + fonts → CSS custom properties; reserved picture colour onAccent
  render.mjs            renderScene(ctx, scene): background → photo → mask (optional) → texts → logo
  text-layout.mjs       Auto-fit font size (max→min) + wrapping for a box
  image-input.mjs       Organizer photos + upload (createImageBitmap, EXIF, downscale)
  crop.mjs              Pan/zoom state math (pure) + pointer-events wiring
  share.mjs             canShare/share/download + in-app-browser fallback panel
  fonts.mjs             FontFace preload, timeout, visible error
  a11y.mjs              Live region, focus utils, radiogroup helpers
  in-app-browser.mjs    UA sniff (Instagram/LinkedIn/Facebook) → flags
  ui/                   DOM builders for each step (one module per step)
                        poster-rail.mjs: phones, one small poster per line (T-120)
```

## Data flow

```
config/active.json → config/<year>.json → config-loader (validate; on error: banner, stop)
   → state (phase resolved from phase.mode + ?phase= override)
   → UI (image picker, tagline radios, format radios, crop surface)
   → renderScene(state) on every change (rAF-batched) → preview canvas
   → on "Share"/"Download": renderScene to full-res canvas → toBlob → share/download
```

- Phase resolution is a pure function `resolvePhase(config, now, urlParam)`.
- Feature resolution: `global features ← per-phase features{}` override per key.
- Crop state (`{scale, x, y}`) is pure math in `crop.mjs`; pointers and sliders both feed it.

## Render pipeline (per format)

1. `photo` box: draw the bitmap with cover-crop + user pan/zoom, clipped to the window.
2. `mask` PNG: drawn full-canvas over the photo (transparent window = photo shows; solid parts can
   carry brand color; scrims are legal in any format). Overlap between boxes is not validated;
   box placement is the maintainer's responsibility.
3. Text boxes (`tagline`, `headline`, optional `name`/`role`/`sessionTitle`): `text-layout.mjs`
   picks the largest fontSize in `[max, min]` that fits; wraps; aligns.
4. `logo` box: drawn contained (aspect kept), SVG rasterized once per size.

Preview: same `renderScene`, canvas scaled by CSS; devicePixelRatio-aware.

## Error and fallback strategy

| Failure | Behavior |
|---|---|
| Config invalid at load | Full-page banner listing field-path errors; app does not start |
| Asset 404 (mask/photo/logo) | On-screen error card naming the file; other formats keep working |
| Font load timeout/failure | Visible notice; render falls back to system font; export continues |
| HEIC undecodable | Clear error + "shot in JPEG / open in Safari" hint; no crash |
| Canvas/OOM (huge image) | Downscale to 4000px edge on input; retry once at 2000px |
| share() rejected/absent | Download fallback; in-app browsers: "Open in browser" + copy link |
| Everything else | Try/catch at module boundary → error card in the step, never a blank page |

Never fail silently: every caught error surfaces in the UI, most with the config field path.

## Rejected alternatives (and why)

- **html2canvas / html-to-image (2026 approach)**: font loss and main-thread stalls on iOS; the
  DOM→SVG→canvas detour burned the user activation `navigator.share` needs. Confirmed by bundle
  analysis of the 2026 app (3× `toDataURL`, `cloneNode`).
- **Satori**: needs a build + WASM for layout; violates the no-build constraint.
- **Fabric/Konva**: object model + 300KB+ for what is 4 draw calls; hand-rolled canvas is smaller.
- **Next.js/React (2026)**: build step, Vercel lock-in, deploy complexity for a 3-step tool.
- **Vite + Preact**: no clear need — no state spread, no components reuse, and it reintroduces a
  build. Revisit only if the UI outgrows hand-rolled DOM (no sign of that).
- **YAML config**: comments were nice, but JSON's `$schema` gives hover-help + validation in the
  GitHub web editor (github.dev) out of the box; YAML needs a vendored parser and loses that.
  Descriptions live in the schema, which the editor shows on hover. (Felix confirmed JSON, 7a.)
- **Hand-rolled config validator**: loses schema-as-documentation and ajv's field-path errors.
- **WASM HEIC fallback**: lazy-loading a decoder per upload adds ~1MB+ for an edge case iOS 17+
  already covers; error message instead (MVP). Revisit if device tests show real need.
- **npm/Node in CI beyond node itself**: `check-config.mjs` uses only node stdlib + the vendored
  ajv bundle; no `npm install` step, so CI is fast and cannot break on registry hiccups.

## Privacy notes for implementers

- Export via canvas strips EXIF/GPS (state this in the UI privacy note).
- No external requests: fonts/scripts/images self-hosted; CSP meta tag in both HTML pages.
- `accept="image/*"` + `createImageBitmap` keeps uploads in memory only; nothing persisted.

## Performance notes

- Full-res canvas is created only at export (1080×1920 max) — preview renders at CSS size × dpr.
- rAF-batched re-render on state change; pan/zoom renders at preview resolution only.
- Fonts preloaded with `document.fonts.load('700 64px <family>')` + 3s timeout.
- Masks/photos decoded once (`createImageBitmap`) and cached in a small Map by URL.
