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

## Addendum · T-090 picture not centred on the desktop stage

Felix: "the poster sometimes does not sit in the center of the tile it's placed on."

- Cause: on ≥900px the canvas got `margin: 0` inside `.preview`, which is 100% of the stage width. Whenever the picture is narrower than the stage (capped at 32rem, or limited by window height) it sat at the left edge. Measured on live "M6b 8": 1440×900 left 32 px / right 64 px, 1280×720 left 32 / right 179. Phones and short landscape were already centred (`margin: 0 auto`).
- Fix (css/style.css, desktop block): `--pic-w` on `#preview` (same min() as before, dvh via `@supports`), canvas `width: var(--pic-w); margin: 0 auto`, crop slider the same width and centred, so it lines up under the picture instead of spanning the stage.
- Verified by injecting the rules on live: 1440×900 48/48, 1280×720 106/106, 1000×1100 32/32, and 1280×720 with the crop slider shown 128/128 with the slider exactly under the picture. Checks + 23 test files pass. Suggested commit: `M6b 9`.

## Addendum · T-091 loading spinner moves the button label

Felix: "now the loading indication jumps around."

- Cause: the primary was `icon · label · spinner`, centred. Every change re-prepares the image (~0.4 s), the spinner appeared after the label and the centred content shifted ~12 px left, then back when ready. Measured on live "M6b 9" at 1440×900: icon 953 → 965, label 986 → 999.
- Fix: `src/ui/step-download.mjs` wraps icon + spinner in `.btn-icon-box`; css stacks both in one 24 px grid cell and hides the icon while the spinner shows (spinner 18 px, 2 px ring). `src/export.test.mjs` finds the spinner one level deeper.
- Verified by patching the live page: label stays at x 999 through a full prepare cycle, the spinner sits where the icon was. Checks + 23 test files pass. Suggested commit: `M6b 10`.

## Addendum · T-092 page-load "Loading…" jumps

Felix: the "loading" while the full page loads jumps too.

- Cause (since T-085): the stylesheet is added by boot.mjs only after it has fetched build-id.json, so the first paint was unstyled ("Loading…" in Times at 8 px from the corner, white even in dark mode). Then style.css restyled it (system font, 3rem padding, muted), then header + app + footer popped in, and the brand fonts swapped in afterwards.
- Fix:
  - `boot.css` (new, root, unversioned like boot.mjs, linked in index.html head): body colours/margin/font for the first paint, `#loading` as a fixed, centred overlay. The 24 px ring fades in only after 0.4 s, so a normal load shows a blank page and then the finished page. Reduced motion: plain "Loading…" text instead of the ring.
  - index.html: `#loading` is now `div[role=status]` with the ring + visually hidden "Loading…" (boot.mjs still writes its error text into it, which then shows centred).
  - style.css: old `#loading` rule removed; `#app`, header and footer fade in once (0.25 s, off under reduced motion).
  - src/main.mjs: waits for the brand fonts (max 1 s) before revealing the page, so it appears in Poppins straight away.
  - scripts/build-site.sh copies boot.css; build-site test checks it is there and linked. ARCHITECTURE.md line added.
- Verified: checks + 23 test files pass. On the live page with boot.css injected, the ring sits at the exact centre (720, 450 at 1440×900) and reveal fades without layout change. The real first load can only be seen after deploy. Suggested commit: `M6b 11`.
