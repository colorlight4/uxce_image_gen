# Handoff 034 — M6b review

- **Task IDs:** T-074 (review of T-068 to T-084), milestone M6b
- **Goal:** check M6b against PLAN.md (M6b "Done when"), handoffs 031–039 and the 037 decisions; say what blocks closing it.
- **Model that did the work:** Opus (project thread, at Felix's request)
- **Context files read:** PLAN.md M6b, handoffs 031–039, `git diff 5141a30..d002507` (54 files), src/ui/step-download.mjs, src/config-loader.mjs, scripts/validate-config.mjs, config/schema.json, css/style.css, docs/MAINTENANCE.md

## Result

- **Changed files:** this handoff, TASKS.md (T-074 status, new rows T-085–T-088). No code changed.
- **Checks run + output:** check-config OK; check-assets OK (12 files; 2 unreferenced files listed as warnings, kept on purpose); all 22 `src/*.test.mjs` pass. `build-validator.mjs` is dev-only and needs ajv in a temp dir, not run (check-config's hash check passes, so the vendored validator matches the schema).
- **Live check (M6b 5, d002507, deployed 10:33 UTC):** build-id.json carries the new sha, no config banner, no horizontal scroll.
  - 390×844: header row, pinned stage, photo row with "Your photo", tagline list, bottom button bar (`--bar-h` 81px), the upload input has its name.
  - 1440×900: page exactly 900px, stage left, controls right, chrome text only in Poppins.
  - States (uploaded + slider, format picker, result + error in the bar, dark, 360×640, 700×390, 768×1024) were checked in handoff 039 with the working-tree CSS injected; the live build matches those screenshots.

### Acceptance (PLAN M6b "Done when")

| Item | Status |
|---|---|
| Nothing before the first choice except title/subtitle/preview; format switch third | met (phones show the date in the header instead of the H1, decision 037) |
| One format → no picker; gridOverlay/organizerCrop off → no lines, no crop on organizer photos | met, unit-tested |
| Desktop: preview left on stage, controls right, CTA visible at 1440×900 | met, seen live |
| Phone: preview visible while choosing, no horizontal scroll, CTA one-handed | met in the browser; iPhone Safari not yet seen |
| Picture reads tagline → logo, headline optional | met (render diff + tests) |
| "Your photo" tile after upload with "Change" | met (code, tests, simulated look); real upload on a device not seen |
| Primary label stable while preparing | met, tested |
| CTA hierarchy (ink primary, secondary, info line, privacy once) | met, **but see T-086**: the desktop "Share image" button downloads |
| Contrast, focus, 44px targets, keyboard, live regions | met in Chrome; VoiceOver open (T-088) |
| Schema additions documented | met: schema descriptions + MAINTENANCE.md cover gridOverlay, organizerCrop, optional headline, site, logoColor, assets/shared |
| Branding + legal footer, no external requests | met |
| Felix compared v0 and new side by side on iPhone + desktop | **open** |
| Handoffs + TASKS updated | met |

## Findings

**T-085 MED — after a deploy, the page runs old CSS and old JS for up to 10 minutes (seen live today).** T-078 versions the config, schema and validator with `?v=<sha>`, but `index.html` loads `css/style.css` and `src/main.mjs` without a version, and every module import is unversioned too. GitHub Pages sends `max-age=600`. Right after this deploy the pane had the new build-id but showed yesterday's CSS and modules (old dashed upload box, no bottom bar) until I forced a reload of each file. Worse than a stale look: modules are cached one by one, so a browser can combine a new `main.mjs` with an old `ui/step-download.mjs`, and a missing export stops the app at "Loading…". Fix direction: the deploy step publishes the code under a versioned path (`_site/v/<sha>/css`, `_site/v/<sha>/src`) and rewrites the two references in `_site/index.html`; relative imports then resolve inside that folder, so the whole module graph is one set. Config, assets and build-id stay where they are. Keep CSP `'self'` (same origin). Matters for every code deploy before launch; config-only deploys are already safe.

**T-086 MED — on desktop with Web Share (Safari macOS, Edge on Windows) the "Share image" button downloads.** `actionSet()` labels the secondary "Share image" with `altShares: true`, but the secondary click handler always calls `download()`. `src/export.test.mjs` (around line 69) asserts that clicking it downloads, so the test protects the bug. Fix: when `altShares` is true, the secondary uses the same `shareOrDownload` path as the primary (with `busy` and the disabled buttons). Fix the test to expect a share call. Chrome desktop and the pane have no `navigator.share`, which is why nobody saw it.

**T-087 LOW — the browser chrome is olive.** `main.mjs` sets `<meta name="theme-color">` to the accent. Decision 037 keeps the accent out of the chrome; on iPhone Safari and Android the toolbar turns olive above a neutral page. Set it to the page background (two meta tags with `media="(prefers-color-scheme: …)"`, or just `--bg` light). Same session: the footer on phones wraps to two 44px rows and sits about 50px below the privacy line; tighten the top margin below 900px.

**T-088 LOW (until tested) — VoiceOver and the photo group.** `.choices.photos` (role `radiogroup`) is `display: contents` so the upload tile can share the 4-column grid. Older WebKit dropped `display: contents` elements from the accessibility tree; recent versions fixed most roles, but this is the screen-reader path for choosing a photo. Felix's iPhone round decides: if VoiceOver does not say "Organizer photos, radio group", change the layout to `.step:has(.photos) { grid-template-columns: auto 6.5rem }` with `.photos` as its own 3-column grid, and drop `display: contents`.

Not findings, noted:
- On phones with Web Share, "Download instead" sits in the page flow above the info line, away from the primary in the bottom bar. Acceptable (it is the rare path); revisit only if the iPhone round finds it confusing.
- With `customTagline` on, a text input plus a fixed bar on iOS can collide with the keyboard. The feature is off; check when it is switched on.
- `assets/2027/fonts/inter-bold.woff2` and `assets/2027/logo.svg` are unreferenced (kept per "delete nothing").

## Do-not-touch (next session)

- The desktop and phone layout in css/style.css (038/039): verified live; T-087 only changes the footer margin on phones.
- config/schema.json: no finding needs a schema change.

## Open questions / risks

- M6b closes after T-085 and T-086 are fixed and Felix has done the iPhone round (Safari light and dark, upload a photo and crop, Save or share, VoiceOver for T-088, Instagram or LinkedIn in-app) plus the v0 side-by-side.

## Suggested next step

- One Sonnet medium session: T-085, T-086, T-087 (handoff 040). Then Felix pushes and does the iPhone round; T-088 only if VoiceOver fails. Then M6b is done and M7 (T-041 real assets) can start.
