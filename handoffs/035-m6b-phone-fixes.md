# Handoff 035 — M6b session 2b: phone fixes + cache consistency

- **Task IDs:** T-079, T-078
- **Model:** Sonnet (lead, no sub-agents; the unit test was a 10-line file, done inline instead of via Haiku)

## Result

- **T-079 (a–c):** css/style.css. `--pin-h: clamp(180px, 30svh, 280px)` (vh fallback in `:root`, svh under `@supports`); canvas width = `--pin-h` × `--ar`. Pinned `#preview` is full-bleed (`margin-inline:-1rem`), opaque, hairline + soft shadow. `html { scroll-padding-top: pin-h + --pin-extra + 1rem + 8px }`; `--pin-extra` is 56px when the crop slider is visible (set via `html:has(...)`).
- **max-height 559px branch:** kept (only the canvas is pinned, slider scrolls; `--pin-extra` 0 there), same full-bleed/opaque styling.
- **T-079 (d):** footer items are flex children (`span`/`a`), gap instead of " · " separators, so items wrap whole. Separators removed (simplest way to have none dangle).
- **T-078:** new src/build-id.mjs (`BUILD_ID = ''`, `versioned(path)`); deploy job `sed`s the commit sha into `_site/src/build-id.mjs` and fails if the stamp is missing. config-loader versions active.json, year config, schema; `validateConfig(config, schema, buildId)` versions the dynamic validator import. No sha → URLs unchanged (CLI/tests). docs/MAINTENANCE.md: "After a deploy". src/build-id.test.mjs.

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
- Old cached main.mjs/config-loader could still pair with an old validator — consistent old set, not a mix.
