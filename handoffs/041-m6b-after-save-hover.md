# 041 · M6b · After-save layout and button hover (T-089)

Done by Claude (Opus) in the project thread, from Felix's report: "after downloading/sharing an image the layout breaks" and "the hover color for some button makes them hard to use". Not committed. Suggested commit: `M6b 8`.

## What was wrong (seen on the live "M6b 7" page)

1. **Layout after a save.** `setSaved()` unhid "Copy hashtags" in the page flow and called `scrollIntoView` on it.
   - Phone 390×700 (one-screen layout): the page jumped 113 px, the header scrolled away, the photo row slid under the pinned stage, and "Download instead" moved from centred to the left because "Copy hashtags" joined its row.
   - Phone 390×844: 17 px jump that cut the header logo in half.
   - Desktop: the controls column grew by a row and re-centred (title moved up), "Copy hashtags" sat indented between message and info lines.
2. **Hover.** `.btn:hover` (ink fill `#2a2a2a`, dark mode `#fff`) also hit `.btn-secondary` text buttons ("Share image", "Download instead", "Copy hashtags"). Their text is `--fg`, so on hover it was ink on ink (light) or `#f4f4f4` on white (dark): unreadable.

## What changed

- `src/ui/step-download.mjs`: new `.export-result` row = message + "Copy hashtags" + select-to-copy box, placed in `.cta-bar` after the primary. `setSaved()` no longer scrolls. `copyTags`/`tagBox` removed from the step's flow children.
- `css/style.css`:
  - `.export-result`: one line, message left, "Copy hashtags" right; hidden while empty; on ≥900px the empty row stays reserved (`visibility: hidden`) so nothing re-centres. "Copy hashtags" keeps a 44 px hit area but takes 24 px of layout (negative block margin), so the phone bar grows 81 → 113 px instead of adding a button row.
  - Hover: ink fill only on `.btn:not(.btn-secondary)`; `.btn-secondary:hover` = `--surface` tint + 2 px underline (works in light and dark).
  - `.btn-primary` transition now includes `background-color` (the `filter` transition had replaced it, so hover snapped).
- `src/visibility.test.mjs`: buttons picked by class, not position; new asserts that the message and "Copy hashtags" sit in the result row inside `.cta-bar`.

## Verified

- check-config OK, check-assets OK (same two unreferenced-file warnings), all 23 test files pass.
- Live page with the new rules injected and the DOM moved to match (unpushed code): phone 390×700 with a share-capable stub, after "Save or share": scrollY stays 0, nothing in the flow moves, bar shows "Saved. Post it with #uxce27 · Copy hashtags" above the button. Desktop 1440×900: every element keeps its position after "Download image"; hover on "Share image" (light) and "Copy hashtags" (dark) shows the tint with readable text.

## Not verified / open

- The real iOS share sheet (only stubbed here). Felix: on the iPhone, tap "Save or share", share or cancel, and check the bar and page don't jump.
- Phones ≤ 360 px: the result row wraps to two lines ("Copy hashtags" under the message). Acceptable, not seen rendered.

## Decisions

- Kept "Copy hashtags" after a save (no removal), only moved it next to the message it belongs to.
