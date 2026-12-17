# Handoff 035 — M6b session 2b: phone fixes + cache consistency

- **Task IDs:** T-079, T-078
- **Model:** Sonnet (lead, no sub-agents; the unit test was a 10-line file, done inline instead of via Haiku)

## Result

- **T-079 (a–c):** css/style.css. `--pin-h: clamp(180px, 30svh, 280px)` (vh fallback in `:root`, svh under `@supports`); canvas width = `--pin-h` × `--ar`. Pinned `#preview` is full-bleed (`margin-inline:-1rem`), opaque, hairline + soft shadow. `html { scroll-padding-top: pin-h + --pin-extra + 1rem + 8px }`; `--pin-extra` is 56px when the crop slider is visible (set via `html:has(...)`).
- **max-height 559px branch:** kept (only the canvas is pinned, slider scrolls; `--pin-extra` 0 there), same full-bleed/opaque styling.
- **T-079 (d):** footer items are flex children (`span`/`a`), gap instead of " · " separators, so items wrap whole. Separators removed (simplest way to have none dangle).
- **T-078 (revised):** the id is no longer a module. Deploy writes `_site/build-id.json` (`{"id":"<sha>"}`, fails if missing); committed copy is `{"id":""}`. config-loader fetches it with `no-cache`, then requests active.json, year config, schema.json and dynamically imports `scripts/validate-config.mjs` (no longer a static import) all with `?v=<id>`; the validator import inherits the tag via `validateConfig(config, schema, tag)`. If validation fails and an id exists, one retry with `?v=<id>-retry`, schema `cache:'reload'`; banner only if that fails too. `src/build-id.mjs` is now just `versioned()`. `loadConfig({fetchFn, importFn})` is injectable for tests. src/build-id.test.mjs covers helper, id-from-JSON, empty/missing id (no `?v=`, no retry), retry success, double failure. CLI unchanged. docs/MAINTENANCE.md paragraph still accurate.

## Checks run

- check-config OK, check-assets OK (10), all src/*.test.mjs pass.
- Headless Chrome (iframe harness, removed): 390×844 pinned 270 px, left 0, width 390, footer 88 px (2 lines), tagline row and primary button below pinned block after focus; 320×568 pinned 197 px, footer 3 lines (109 px); 844×390 canvas-only pin, no overflow.
- **Not run:** deploy with real sha (workflow sed unverified on CI), ?v= requests with a fake sha in the network tab (unit test only), real iPhone, "See you at" field (not enabled in 2027 config), dark mode.

## Decisions

1. Separators dropped on all widths rather than hidden on wrap.
2. Single-line CSS `:has()` for `--pin-extra` (iOS 16+ supports it).
3. active.json also gets ?v= (harmless, same set).

## Open questions / risks

- 320 px footer is three lines (spec asked two only at 390).
- A cached old `config-loader.mjs` is harmless: the id and the validator modules are always fetched fresh/versioned, so a stale loader cannot pair an old validator with the new config. Only the transitional deploy (loader from before this change) is exposed once.
- Verified in headless Chrome against a local copy with `{"id":"fake1"}`: build-id.json (no-cache), active.json, 2027.json, schema.json, validate-config.mjs, config-validator.mjs all requested with `?v=fake1`, no banner. Real deploy still unverified.
