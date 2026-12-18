# Handoff 040 — M6b review fixes

- **Task IDs:** T-085, T-086, T-087 (from handoff 034), milestone M6b
- **Goal:** every visitor gets the CSS and JavaScript of one deploy as a set, and desktop "Share image" shares.
- **Model that did the work:** Sonnet (project thread), at Felix's request after the Opus review.
- **Context files read:** handoffs/034, .github/workflows/validate.yml, src/config-loader.mjs, src/ui/step-download.mjs, src/share.mjs, src/export.test.mjs

## Result

- **Changed files:** boot.mjs (new), scripts/build-site.sh (new), src/build-site.test.mjs (new), index.html, preview.html, .github/workflows/validate.yml, src/ui/step-download.mjs, src/export.test.mjs, src/main.mjs, css/style.css, ARCHITECTURE.md. Not changed: render, config, schema, assets.
- **Checks run + output:** check-config OK, check-assets OK (12 files), all 23 `src/*.test.mjs` pass (incl. the new build-site test and the changed export test).
- **T-085:** `index.html` and `preview.html` now load only `boot.mjs` (plus `data-entry` on `<html>` for the entry module). boot.mjs reads `build-id.json` (always revalidated), adds the stylesheet link and imports the entry from `v/<id>/`. The deploy builds `_site` with `scripts/build-site.sh <sha>`: css, src and the validator go to `v/<sha>/`; config, assets, build-id.json stay at the page root. Locally the id is empty, so the repo's unversioned paths are used and nothing changes for development. `src/build-site.test.mjs` builds a site, checks that all 55 relative imports resolve inside `v/<id>/`, that boot picks the versioned css and entry, and that `loadConfig` works from there.
- **T-086:** the share path is one function (`shareFlow`) used by the touch primary and the desktop secondary. Desktop with Web Share: "Share image" calls `share()`, buttons are disabled while it is pending, a cancel is silent. The test now asserts share (not download) and has a cancel case.
- **T-087:** `theme-color` is `#ffffff` (light) and `#141414` (dark) in index.html; main.mjs no longer sets it to the accent. Footer top margin on phones 1rem (was 2rem). Done directly, not via Haiku (two one-line edits).

## Decisions

- Chose a boot file over rewriting the references in `index.html` at deploy time. Rewriting would break any cached `index.html` after the next deploy (it would point at a folder that no longer exists); with `boot.mjs` the page itself never changes and only the tiny boot file can be stale, and it holds no imports.
- The stylesheet is added by boot, so for a moment (tens of ms) "Loading…" appears unstyled; boot waits for the stylesheet before importing the app. CSP stays `'self'`.
- No unversioned copy of css/src is kept in `_site`. A browser that cached the old `index.html` (up to 10 min) requests `css/style.css` and `src/main.mjs`, which no longer exist, so the first deploy after this change can show a broken page once, for at most 10 minutes, to anyone who opened the site just before. Pre-launch only Felix and the team see it; a reload after the window fixes it.

## Do-not-touch (next session)

- boot.mjs has no imports on purpose; keep it that way.

## Open questions / risks

- Not seen on the real Pages deploy yet (cannot serve `_site` to the browser pane): after the push, open the site, check in the Network panel that css and every module come from `/v/<sha>/`, and that a second push shows the new page on a normal reload.
- Desktop Safari/Edge "Share image": only unit-tested (fake `navigator.share`).

## Suggested next step

- Felix pushes, then the iPhone round and the v0 side-by-side from handoff 034. M6b closes after that; T-088 only if VoiceOver fails.
