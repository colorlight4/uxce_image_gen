# Handoff 044 — page look

- **Task IDs:** T-098, T-099, T-100, milestone M6b (final round, session 3 of 4)
- **Goal:** white page, one bar in the year colour, grey stage, big taglines with slim radio markers, light only; new wording; neutral favicon.
- **Model that did the work:** Sonnet (tests updated by Haiku via scaffolder, diff reviewed)
- **Context files read:** CLAUDE.md, handoffs/043, handoffs/044-page-look-reference.css, css/style.css, boot.css, index.html, src/main.mjs, src/ui/site.mjs, step-image.mjs, step-tagline.mjs

## Result

- **Changed files:** css/style.css, boot.css, index.html, favicon.svg, preview.html, src/main.mjs, src/ui/{site,step-image,step-tagline,step-download}.mjs, src/{site,step-image,export}.test.mjs, TASKS.md.
- **CSS fold (T-098):** the reference is folded in, not loaded. Old rules replaced; removed: tinted row, grouped-list corners, tick mark, hair divider, bold row. The desktop block moved to the end of style.css so it beats the base rules. Checked by computed styles of every element and pseudo-element, merged file vs old file + reference appended, at 1440×900, 390×753, 375×553, 360×640, 390×664, 800×1000, base and `?phase=post`: the only differences are invisible (hidden elements, unused radii, max-width 72rem vs 66rem where not binding).
- **Dark mode (T-099):** all `prefers-color-scheme: dark` rules and the dark theme-color removed; `theme-color` #ffffff, `color-scheme: light` (CSS and meta).
- **Wording (T-100):** H1 "Make your share image" everywhere (main.mjs no longer overwrites it; `document.title` unchanged). Phone header shows "Make your / share image", aria-hidden. Labels "Your photo" / "Your line" / "Upload", info line with commas, "share image" in the in-app notice and the file name `uxcamp-europe-share-image.*`. favicon background #141414.
- **Checks run:** check-config OK, check-assets OK (11 files), all `src/*.test.mjs` pass.
- **Seen in Chrome (headless, dark system setting emulated, DPR 2):**
  - body background white at every size, also while loading (boot.css has no dark rule).
  - 1440×900: logo 48 px, H1 in capitals on two lines, picture centred on the grey stage, scrollHeight 900 (no scrolling). 1280×720: renders, scrolls (927 px of content; as before).
  - 390×753 with 34 px safe area (CDP override): three taglines end at y=629, bar starts at 638.
  - 390×664, 375×553, 360×640: button visible (bar fixed), no horizontal scroll (scrollWidth = width).
  - 667×331: pinned picture's top is 8 px after scrolling = below the bar.
  - Rows 44 px (46 desktop), thin ring + small dot on the chosen line; the longest line stays on one line at 390 px and desktop (`?phase=live`, `?phase=post`).
  - preview.html: 10 cells render.
  - Local config with accent #2F5DA8 (not committed): only `--accent`/`--on-accent` change; the bar and the picture's canvas pixels recolour; no other computed property differs.
- **Not seen:** a real own-photo upload (crop control faked by un-hiding it; drag/zoom not exercised), keyboard Tab flow by hand, Firefox/Safari.

## Decisions

- Tagline row hover is wrapped in `@media (hover: hover)` (reference had it bare) so touch devices get no sticky hover.
- `.dropzone` now has the grey stage and ink text in its base rule; the uploaded tile sets `color: muted` itself. While dragging, the tint now shows (in the reference the stage colour hid it).
- 1440×900 did not fit by 27 px: the last step lost its bottom margin on desktop (`#steps > .step:last-child`).
- Landscape: `.preview` sticks at `top: var(--bar)`, and the html scroll-padding includes `--bar`.
- Phone `scroll-padding-top` raised from pin+36 to pin+82 px: the taller stage (bar, 14/24 padding) covered the step label when a radio was focused. With the page scrolled by keyboard the label stays below the stage. When the user is already at the bottom of the page and the row is visible, the browser does not scroll and the label may sit under the stage; that is normal scrolling.
- `--surface` still uses color-mix from `--ink` (grey of the upload tile hover, format switch); accent is not used for it.
- config/schema.json description and docs still say "sharepic" (not visitor-visible); left alone.

## Do-not-touch (next session)

- css/style.css desktop block position (last): it relies on coming after the base rules.

## Open questions / risks

- iPhone: Safari colours the area behind the clock from the bar (see checklist).

## Suggested next step

- Session 4 of 4 (Felix's list), then M6b review.

## Addendum — T-101 (bar scrolls away, stage pins at the top)

- iOS 27 Safari shows the page behind its address area, so a fixed bar cut the header in half while scrolling. `body::before` is now `position: absolute` (scrolls away with the header); stage pins at `top: 0` (phone portrait, landscape `.preview`) and `top: 1rem` (desktop); the 8 px bar is out of both `scroll-padding-top` values (phone 82 → 74 px). Nothing else changed; css/style.css only.

## Addendum — T-102 (hashtag row always visible)

- `.export-result` is now always shown directly above the main button (phone bar and desktop). Idle: static `.export-hint` ("Post it with **#uxce27**", outside the `role="status"` paragraph, hidden while a message shows) + "Copy hashtags". Saved/shared: "Saved. Now add #uxce27" and `is-saved` (solid ink button). Copied: "Copied. Now paste them.", `is-saved` off. A photo/crop/tagline change returns to idle. `.cta-bar` DOM order is now error card, row, button (phone: plain `column`, no `column-reverse`; desktop order rule for the row).
- Phone portrait: bar padding 10px / `max(14px, safe-area)`, `--pin-h: clamp(160px, 26svh, 230px)`. Desktop: `.export-info` margin-top .875rem → .25rem, otherwise 1440×900 scrolled by 9 px.
- Checks: check-config, check-assets, all src/*.test.mjs pass (new idle→saved→copied→idle test in visibility.test.mjs). Headless Chrome (CDP, clipboard/share stubbed): 390×753 (34px safe area), 390×664, 375×553, 360×640, 667×331, 1440×900: row directly above the button, button position identical idle/saved/copied, 1440×900 does not scroll, footer ends at the bar's top edge when scrolled to the end.
- Not seen: real iOS/Android share sheet. If the share fails and falls back to a download, the row keeps `is-saved` with the "Sharing did not work…" message (the download counts as saved).
