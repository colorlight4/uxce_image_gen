# Handoff 033 — M6b session 2: layout, visual pass, copy, branding + legal

- **Task IDs:** T-071, T-072, T-073, T-077 (T-041 note), milestone M6b
- **Goal:** final layout and look: two columns on desktop, pinned preview on phones, brand accent, clear copy, light header and legal footer.
- **Model that did the work:** Sonnet (lead) + Haiku scaffolder (theme.test.mjs, site.test.mjs)
- **Context files read:** CLAUDE.md, handoffs/031, 032, PLAN.md (M6b), index.html, css/style.css, src/main.mjs, src/ui/*.mjs, config/schema.json, docs/MAINTENANCE.md

## Result

- **New:** src/theme.mjs (contrastRatio, pickOnAccent, applyBrand), src/ui/icons.mjs (download/share/upload SVGs), src/ui/site.mjs (footerItems, buildHeader, buildFooter), src/theme.test.mjs, src/site.test.mjs.
- **Changed:** index.html, css/style.css, src/main.mjs, src/ui/{step-image,step-tagline,step-download,preview}.mjs, config/schema.json (`site` block + `httpsUrl` def only), config/2027.json (`site`), scripts/vendor/config-validator.mjs (rebuilt), docs/MAINTENANCE.md, TASKS.md, tests: export/step-image/visibility (icon stub, label lookup, new success text), preview (style.setProperty stub).
- **T-071:** ≥ 900 px grid `27.5rem | 1fr` in a 70rem container; preview sticky at `top: 1rem`, width = min(column, (100dvh − 9rem) × aspect ratio) via a `--ar` custom property that preview.mjs sets. < 900 px: `#preview` sticky at top 0 with page background + hairline; canvas ≤ 40vh. Crop slider stays in the pinned block when viewport height ≥ 560 px (40vh + ~56 px ≤ 50vh); shorter viewports use `display: contents` so only the canvas section is pinned and the slider scrolls. `scroll-padding-top` keeps focused rows from hiding under the pinned preview.
- **T-072:** `applyBrand` sets --accent, --ink, --paper, --on-accent, --font-heading (first brand font for headings; body stays system-ui). Primary: accent, 56 px, radius 10, icon (share vs download follows the label). Secondary: underlined text button, 44 px. Tiles square, radius 10, 3 px accent ring + ✓ badge (badge uses accent/on-accent), labels removed (alt kept). Upload zone dashed with icon; uploaded tile has the same look. Taglines: visible native radios in 44 px rows. Headings 16 px bold.
- **T-073:** H1 "Make your {name} {year} share image", subtitle dateLine; headings "Choose a photo / Choose a tagline / Format"; top privacy blockquote removed; "Made on your device. …" under the info line; upload zone keeps its note. Success: "Saved. Post it with #uxce27" (download and share) + "Copy hashtags" (clipboard, else read-only input selected). Still one status channel.
- **T-077:** optional `site` {homeUrl, legalNoticeUrl, privacyUrl} (https pattern). Header logo (32 px, alt = event name) links to homeUrl, plain image without it. Footer drops missing items; no `site` → "A tool by …" only. Title/description/theme-color; CSP untouched.

## Checks run + output

- `node scripts/check-config.mjs` → OK; `node scripts/check-assets.mjs` → OK (10 files); all 20 src/*.test.mjs pass.
- **Contrast:** ink #141414 on accent #FF4D2E = **5.57:1** (white would be 3.31:1) → picker returns ink; meets 4.5:1.
- Headless Chrome: 1440×900 two columns, primary button visible without scrolling (bottom ≈ 713 px); 390×844 preview ≈ 40vh; 320×640 no horizontal overflow; header link, footer links, title and theme-color read from the rendered DOM; preview.html renders 10 canvases. Not run: network tab, real scroll-while-pinned, keyboard pass, dark mode, iPhone.

## Decisions

1. **Tab order vs visual order:** DOM stays preview → choices (needed for the pinned-top phone layout); on desktop the preview is visually right. Chosen: no `order`/reorder trick. Impact is small: the canvas is tabbable only after an upload (organizerCrop off), and the crop slider appears then, so Tab goes preview+slider → choices.
2. Download step heading kept as a screen-reader-only h2 "Share your image" (structure without a visible numbered heading).
3. Footer host strips a leading `www.` ("uxcampeurope.org").
4. Taglines got a new `.choice-row` class; the format picker keeps its boxed look (not in the brief).
5. Fixed a pre-existing bug found on the way: `.crop-control{display:flex}` overrode `[hidden]`, so the zoom slider was visible with organizerCrop off.
6. Static HTML title/description/theme-color are generic fallbacks; JS sets year + accent. Crawlers (Slack/LinkedIn) see only the static ones.

## Do-not-touch (next session)

- Export invariants in step-download.mjs (blob pre-gen, no await before share, stale re-read); config/2027.json compact formatting; validator only via build-validator.mjs; organizerCrop gate in crop-control.mjs.

## Open questions / risks

- Logo is drawn on the page background; a dark logo on dark mode needs a light variant (placeholder logo is orange, fine today).
- Accent ring on white is 3.31:1 (≥ 3:1 non-text), ✓ badge carries the non-colour marker.
- Device checks pending (Felix): iPhone sticky behaviour with the Safari toolbar, dvh sizing, Copy hashtags in-app.

## Suggested next step

- Session 3: Felix side-by-side on iPhone + desktop, then Opus review (T-074, handoff 034). og:image goes with T-041.
