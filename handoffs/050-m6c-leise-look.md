# Handoff 050 — new look "Leise", swipe rail and move mode

- **Task IDs:** T-119, T-120, T-121, T-122, T-123, milestone M6c (session 1 of 2)
- **Goal:** phones swipe through finished posters, desktop has everything next to the poster, and an own photo moves only after "Move or zoom photo".
- **Model that did the work:** Opus (the rows say Sonnet); Haiku updated the existing tests and wrote the T-119 tests, diff reviewed
- **Context files read:** CLAUDE.md, handoffs/049, the leise-reference files, css/style.css, src/main.mjs, src/state.mjs, src/render.mjs, src/ui/*

## Result

- **New files:** src/ui/poster-rail.mjs, src/poster-rail.test.mjs, css/check.svg
- **Changed files:** css/style.css, boot.css, index.html, config/2027.json (poster lines), docs/MAINTENANCE.md, ARCHITECTURE.md, PLAN.md, TASKS.md, src/main.mjs, state.mjs, theme.mjs, share.mjs, export.mjs, image-input.mjs, src/ui/crop-control.mjs, preview.mjs, step-image.mjs, step-tagline.mjs, step-download.mjs, banner.mjs, icons.mjs, and 8 existing test files. No schema change, fixtures untouched.
- **Checks run + output:** check-config OK; check-assets OK (11 files; 3 unreferenced files as before); 25 test files, 0 failed. `build-site.sh` output loads css/check.svg from `v/<id>/css/`.
- Committed on `dev`, not pushed.

### Seen in the browser (headless Chrome on macOS, system font, 34 px bottom safe area in portrait)

The prototype and the build were measured side by side at the first six sizes, each at start, with an own photo and in the move mode: positions and sizes agree within 1 px. Left over are differences nobody sees (corner radius on clipped pictures) and 12 instead of 10 px corners on the empty upload tile on phones.

| Size | Seen |
|---|---|
| 390×664, 390×753 | Poster, photo row, hashtag row and button visible without scrolling (photo row ends at 506 / 595, bar starts at 516 / 605). The move mode shifts the photo row by 1 px, and back. |
| 375×667, 320×568 | Nothing overlaps, no sideways scrolling, header text on two lines at 320. Move mode: 1 px. |
| 1440×900 | Page is exactly 900 high, in `?phase=live` too. Dragging and `+` without the mode do nothing; in the mode the cursor is `move`, drag and arrow keys move the photo, Escape ends it. |
| 1280×720 | Same as the prototype: usable, a little scrolling down to the info lines. |
| 667×331 | The page scrolls as a whole; text, photos, button, slider and "Done" can be reached; a drag in the mode does not scroll the page. |
| 768×1024, 1024×768 | Rail with both neighbours / desktop layout; turning there and back keeps the chosen poster centred. |

- Swiping, tapping a neighbour and arrow keys change the text; swiping works with an own photo. The downloaded 1080×1350 file matches the poster shown (own photo, moved and pinched, other line).
- Unreadable photo: message directly below the poster at all four phone sizes, also when the page was scrolled.
- `?phase=live` starts with "I’m pitching at"; `?phase=post` shows "I pitched at" as its first poster. An open page that reaches the live date rebuilds the rail.
- Safe area 0 → 34 → 17 → 0 (toolbar, T-115/T-118): page length and the space under the button stay the same.
- Forced colours (phone, move mode, desktop), reduced motion (the rail jumps), Instagram in-app browser, missing photo file, and the switched-off options customTagline, organizerCrop, gridOverlay, story and landscape were looked at with test configs. preview.html renders all 10 cells.

**Not checked:** a real iPhone or Safari, VoiceOver, iOS 16.0/16.1 without color-mix (the plain shadow is only written, not seen), and the share sheet (the "Done. …" message is unit-tested).

## Decisions

- The prototype's `html[data-adjust]`/`data-own` are not used: the CSS reads the mode from the visible slider. One "Move or zoom photo" button serves phones and desktop.
- Own text chosen on a phone (customTagline): the big preview takes the rail's place, or the text would be visible nowhere. Optional text fields (name, role, session) stay visible on phones; only the list of lines is hidden.
- Short landscape: nothing is pinned any more, the stage scrolls with the page.
- Different from the prototype on purpose: the first and last poster stop in the centre (there 8 px beside it); poster width is capped so a neighbour still peeks in on tall phones; the keyboard focus ring sits on the photo tile (the rounded clipping would have cut it off); filled small buttons use the main button's hover colour.
- The photo error comes first in the photo step's HTML (no CSS `order`) and is scrolled into view, because Chrome moved it behind the pinned poster on a scrolled page.
- With a missing-file message the stage is not pinned; it would be so tall that the photo row could not be reached.
- A new own photo during the move mode keeps the mode; an event photo ends it without moving the focus.
- theme.mjs no longer sets `--font-heading`/`--font-body`: nothing used them any more.

## Do-not-touch (next session)

- `--bar-pad`, `overscroll-behavior-y: none`, and `overflow: clip` on `#preview` (T-097, T-115 to T-118).

## Open questions / risks

- boot.mjs still says "The page could not be loaded …" when the app itself cannot load; texts.md doesn't list it, so it is unchanged.
- Older problems, not touched: on desktop the story format (off by default) is taller than its stage at 1440×900, because `--pic-w` on `#preview` never sees `--ar`; on preview.html the desktop grid puts the format name beside the first pictures.

## Suggested next step

- iPhone round by Felix (swipe, move and pinch, Safari's toolbar, sharing, VoiceOver on the posters), then M6c session 2.
