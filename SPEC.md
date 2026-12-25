# SPEC — UXcamp Europe 2027 share image generator

Static, client-side share image generator for attendees of UXcamp Europe 2027 (May 15–16, 2027, Berlin).
Replaces the 2026 Next.js/Vercel app with a no-build, GitHub-Pages-hosted vanilla web app that a
maintainer controls entirely through `config/` + `assets/`.

## Requirements

### R1 — Core flow (three steps, kept from 2026)

1. **Pick an image:** one of the organizer photos (from config `images[]`) or upload your own.
2. **Pick a tagline:** from the active phase's `taglines[]`; drag/pinch to position the photo in the
   mask window (with a slider + keyboard alternative).
3. **Share or download:** generate the image client-side and hand it to the OS share sheet
   (`navigator.share`) or download it.

Acceptance criteria:

- [ ] All three steps usable on a phone one-handed; no step requires typing.
- [ ] The whole flow works without any optional feature; with all features off, no optional input
      appears anywhere in the UI.
- [ ] Changing format (portrait/square/story) re-renders the preview live.
- [ ] Preview and export are pixel-identical (same render function, same canvas code path).

### R2 — Formats

| Format | Size | Default | Notes |
|--------|------|---------|-------|
| portrait | 1080×1350 (4:5) | yes | Instagram + LinkedIn feed |
| square | 1080×1080 | yes | |
| story | 1080×1920 | yes | 250px safe zone top/bottom; config keeps boxes within [250, 1670] |
| landscape | 1200×627 | off | link previews |
| avatar | 1080×1080 | off | circle ring via mask |

- Export: JPEG q0.9 for photo formats, PNG for avatar, target < 5MB.
- Instagram's profile grid shows a 3:4 crop, which trims the sides of a 4:5 post — keep key content horizontally centered; the portrait preview shows the grid crop as dashed lines (preview only, never exported).
- Acceptance: exporting each enabled format produces a file that opens in iOS Photos + Chrome.

### R3 — Phases

- `phase.mode`: `"auto"` (by `phase.auto.liveStart` / `postStart`) | `"pre"` | `"live"` | `"post"`.
- 2027 dates: pre until 2027-05-14 17:00 Berlin; live from then until 2027-05-16 17:00; post after.
- Each phase: its own headline, default image, taglines, feature overrides (global features as
  baseline, per-phase `features{}` may override).
- `?phase=pre|live|post` overrides for testing; a small "phase: pre (test)" hint shows when active.
- Acceptance: with `phase.mode: "auto"` and a mocked clock crossing liveStart, the UI swaps headline,
  default image and tagline set without reload.

### R3b — Phase switch rehearsal (M7)

- A documented dry-run of the live→post switch (and pre→live) in MAINTENANCE.md, performed before
  the event on production.

### R4 — Config-only maintenance

- One year config (`config/<year>.json`) + `assets/<year>/` control: masks, colors, logo,
  images, taglines, headlines, formats, layout boxes, feature toggles, phase dates, caption
  template, event meta.
- `assets/shared/` holds what is the same every year (brand fonts + their OFL texts); config may
  reference it. Per year: logo, colors, photos, masks. Brand checklist: `docs/MAINTENANCE.md`.
- `config/active.json` points to the active year.
- Validated in the browser at load (banner with field-path errors) and in CI
  (`node scripts/check-config.mjs`) on every push/PR.
- `docs/MAINTENANCE.md` documents every maintenance task; `preview.html` renders all
  format × phase × image combinations.
- Acceptance: a maintainer can add a tagline via the GitHub web editor, and CI rejects a
  misspelled `defaultImage` with a message naming the field.

### R4b — New-year copy

- The 2026→2027 pattern generalizes: copy `config/<year>.json`, point `active.json` at it, drop
  assets into `assets/<year>/`. Same schema, no code change. (M7 checklist in MAINTENANCE.md.)

### R5 — Image input

- Organizer photos from config; user upload via `<input type="file" accept="image/*">` + drag-drop.
- `createImageBitmap(file, { imageOrientation: 'from-image' })` (EXIF orientation honored; EXIF and
  GPS are stripped by the canvas export — privacy note explains this).
- HEIC: iOS Safari 17+ decodes HEIC; older or failing decodes get a clear error with the
  "Open in Safari" hint; no WASM fallback in MVP (decision recorded in ARCHITECTURE.md).
- Downscale to a 4000px edge max before processing (iOS canvas ~16.7MP limit).
- Pinch/drag via Pointer Events, plus zoom slider and keyboard (arrow keys + +/-).
- Acceptance: a 12MP portrait iPhone photo with EXIF rotation renders upright and crops correctly
  in every enabled format.

### R5b — Upload privacy

- A visible privacy note on the upload step: images never leave the device, no uploads, no
  analytics, export strips EXIF/GPS.

### R6 — Sharing and download

- Blob generated before the share tap; `navigator.canShare({files})` → `navigator.share`; fallback
  download link.
- In-app browsers (Instagram/LinkedIn/Facebook UA sniff) can't save blobs: show "Open in your
  browser" + copy-link. Never fail silently.
- Acceptance: share works from Safari iOS into Instagram stories; from the Instagram in-app browser
  the fallback panel shows with the correct hint.

### R7 — Branding from config

- Logo (SVG preferred, PNG works; per year; optional `brand.logoColor` tints a single-colour logo in
  the picture, the page header tints it with a CSS mask), fonts (WOFF2, self-hosted, preloaded with `document.fonts.load` + timeout and visible
  error), colors (named tokens), masks (PNG with transparent window), per-format layout boxes in px.
- Acceptance: swapping `brand.logo` in config changes the preview without code changes.

### R7b — Fonts

- Brand fonts are the website's: Mulish 900 (headings, picture text), Poppins 500/700 (page text),
  all SIL OFL 1.1, self-hosted WOFF2 in `assets/shared/fonts/` (same every year), licence texts
  alongside, sources and hashes in `THIRD_PARTY_NOTICES.md`. `brand.fonts[0]` = headings and
  picture text; the page body uses the family of `brand.fonts[1]`. Fallback: system-ui.
- Placeholder policy closed (T-080): Inter is no longer used. Logo is UXcamp Europe's own interim
  PNG until the final SVG (T-041).

### R8 — Accessibility (WCAG 2.2 AA)

- Keyboard: every control reachable + operable; visible focus; radio groups (image picker,
  taglines, formats) as proper radiogroups; zoom slider + arrow keys for crop.
- Live region announcing phase, format, and errors; reduced-motion honored; touch targets ≥ 44px;
  contrast AA for UI chrome.
- Acceptance: a keyboard-only desktop run completes the full flow.

### R9 — Privacy

- No uploads, no analytics, no trackers, no external requests beyond self-hosted assets (favicon
  included). CSP meta tag restricting sources. Visible privacy note (R5b).

### R9b — Preview page

- `preview.html`: renders every enabled format × phase × organizer image, plus upload-state sanity
  placeholder. Public but unlinked, `<meta name="robots" content="noindex">`. Used by maintainers
  and CI screenshots (optional, manual for MVP).

### R10 — Language and tone

- UI and taglines in English. No i18n structure (Felix's decision — EN only, ever).
- Tone: friendly, collegial, barcamp vocabulary (pitch, session wall, hallway track), no marketing
  superlatives.

## Non-goals

- No backend, no server functions, no database, no auth.
- No WASM HEIC fallback (MVP; revisit only if real-device testing shows it matters).
- No i18n framework or translation files (EN only).
- No multi-year archiving UI, no user accounts, no persistence beyond the session (no localStorage
  of images; at most UI-state like last format).
- No server-side rendering of share images, no API for other tools.
- No editing beyond pan/zoom (no filters, no text-on-canvas editing, no color pickers).
- No IE/legacy support; iOS 16+ (HEIC decode needs 17+, handled with an error message).

## Out of scope until asked

- Custom domains (decide at launch; repo Pages URL is fine per Felix's answer 8c).
- The Instagram in-app browser opening share images directly (platform limitation).
- Image rights/credits beyond a config-controlled footer line (Felix's answer 2c: no credits).

## Test matrix (M6)

Devices × browsers, all with a real photo upload + export:

| Device | Browser | Priority |
|--------|---------|----------|
| iPhone, current iOS | Safari | P0 |
| iPhone, current iOS | Instagram in-app | P0 |
| iPhone, current iOS | LinkedIn in-app | P0 |
| iPhone, current iOS | Chrome (for WebKit share behavior) | P1 |
| Android, current Chrome | Chrome | P0 |
| Desktop | Chrome, Safari, Firefox, Edge | P0 |
| Desktop | keyboard-only run | P0 |
| Reduced motion | iOS + desktop | P1 |

- Real-device testing is Felix's; the automation in CI covers config validation only (no browser
  matrix in CI for MVP).

## Open items

- Final fonts (awaiting Felix's WOFF2 + license confirmation), masks (Figma PNG exports), photos,
  colors, logo SVG — all placeholder until then.
- Caption template placeholders are configurable (`caption.template` with `{tagline}` etc.) —
  flexible, adjustable in JSON (Felix's answer 14).
- Ticket-release deadline: Q1 2027 (Felix's answer 5b) → M0–M5 complete before end of 2026.
