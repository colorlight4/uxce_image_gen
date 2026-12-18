# 037 — M6b visual review: from "vanilla" to calm (Apple/Notion direction)

Date: 2026-12-18 · Round 3 (Fable 5.2). The decision section right below is the current word. Rounds 3 and 2 follow as the reasoning behind it.

## Decision 2026-12-18 (Felix): keep the picture, restyle the page only

The framed poster from round 3 is **not** built. No schema change, no change to `render.mjs`, the config boxes or the masks. Everything below about the *page* stands; everything about the *poster* is kept only as a record.

**What gets built**
- Page chrome from `037-prototype-r3.css`: neutral stage and surfaces, Poppins for all UI text, ink button, four photo tiles with "Your photo" as the fourth, taglines as one grouped list, desktop stage left with centred controls, phone header row + pinned stage + button bar at the bottom.
- Since the picture does not carry the year colour, the page keeps a small trace of it: the selected tagline row gets `color-mix(in oklab, var(--accent) 22%, var(--bg))` as background (the check mark in ink carries the state, so contrast does not depend on the accent) and the crop slider keeps `accent-color`. Not in the sketch; judge it in the first build.
- Phone header row shows the logo left and the config `dateLine` right; the H1 stays in the DOM for screen readers.

**Deviations from earlier M6b decisions, to confirm when you see the build**
- Desktop: preview left, controls right (PLAN M6b says controls left).
- Primary button in ink, not accent (handoff 031 said accent).
- Privacy sentence once, under the button (PLAN M6b says under the button and in the upload zone; the upload zone is now a tile with no room for it).

## Plan (final)

Rows T-081 to T-084. The pending Opus review (handoff 034) covers T-068 to T-084; its findings start at T-085.

| Session | Tasks | Model · effort | Handoff |
|---|---|---|---|
| **S4** restyle + desktop | T-081 tokens, type, button, photo row with upload tile, tagline list, dark mapping. T-082 desktop stage layout. Haiku: upload tile label, empty `export-msg`, privacy line. | **Sonnet · medium** (Haiku default inside) | 038 |
| **S5** phone + states | T-083 header row, pinned stage, `cta-bar`, safe areas, landscape. T-084 every state from the round 2 list, light and dark. | **Sonnet · high** | 039 |
| **S6** review | Felix: iPhone round on the live site. Then review 034. | **Opus · high** | 034 |

---

## Round 3: the picture is the product (record; poster not built)

**What rounds 1 and 2 got wrong.** Both left the exported picture "out of scope" and only restyled the page around it. But the picture fills more than half of the screen, and it is what people post. Put next to the 2026 v0 generator (`037-shots/r3-reference-v0-2026.jpg`) the difference is plain:

| | v0 2026 | now (2027) |
|---|---|---|
| Year colour | fills the whole poster as a frame | appears nowhere in the picture |
| Tagline | centred, uppercase, large | left, sentence case, 64px on a 1080 canvas |
| Logo | 580px wide, centred | 196px wide, bottom right corner |
| Photo | inset in the frame | full bleed, then an empty paper band |

So the picture reads as a photo with a caption strip. That is the "basic and stale" part, and no page styling fixes it. *(Visual hierarchy, Von Restorff: nothing in the product stands out)*

**The principle that answers the brief** (calm, Apple/Notion, works with our design, follows the year): **neutral chrome, colourful product.** The page uses only ink, white and one grey. The year's colour lives in the poster, large. A new year changes the accent in the config and the whole thing follows, and a weak accent can never break a button or a selection mark, because the chrome does not use it.

**Verified in a sketch on the live page** (`037-shots/r3-desktop-1440.jpg`, `r3-phone-390x700.jpg`, CSS in `037-prototype-r3.css`; the photo in the shots is a blurred stand-in, there are no real photos yet):

*Poster, 1080×1350*
- Background: accent.
- Photo: inset, x 48, y 48, 984×860.
- Tagline: centred, uppercase, Mulish 900, 74px, ink, top at y 968.
- Logo: centred, 620px wide, ink, top at y 1100.
- Ink on the olive is 7.5:1. White on it would be 2.4:1, so ink.

*Page chrome, changes against round 2*
- Stage and surfaces are neutral grey (ink mixed into white), not paper-tinted. The poster brings the colour.
- H1 in Poppins 700 at 24px. Mulish 900 now appears only inside the poster.
- Selected photo: ring only, no ✓ badge (the ring is a shape change, so it does not rely on colour). Selected tagline: a check mark at the right of the row.
- Upload tile says "Your photo".
- One info line under the button; the privacy sentence moves to the footer line.
- Desktop: the controls block is vertically centred against the stage, so the empty area below it is gone. Page height 907px at 1440×900.

*Phone*
- The H1 block is replaced by one header row: logo left, "Share image · May 15–16, Berlin" right (the H1 stays for screen readers).
- *Verified at 390×700:* header, poster, four photo tiles, three taglines and the button fit on the first screen without scrolling. The pin stays for smaller phones and for the crop slider, but most people will never see it move.
- With the larger tagline the text in the 231px poster is readable, which was the real complaint about the pinned preview.

**What it needs in code** (the composition itself is config: boxes, colours, alignment already exist)
1. `formats.*.background`: optional colour token, default `paper`. One line in `renderScene`. **Schema change.**
2. Text box `transform: "uppercase"`, optional. One line in `drawText`. **Schema change.** The tagline list in the UI keeps sentence case.
3. New box numbers for portrait, and matching ones for square and story (both off, but they must not rot).
4. The portrait mask PNG is only the paper band, with the paper colour baked into the file (checked: transparent over the photo, #FAF7F2 below). With a background token it is not needed, and one more year colour moves out of an image and into the config. Keep the file, drop the reference.

**Open points**
- Is the framed poster what you want the 2027 picture to be? It is your call and the designer's; the sketch only shows it works with this year's olive.
- The olive is a muted colour. As a full poster it is calm but not exciting; a real photo will decide how it feels. Test with two real photos before judging.
- Dark mode, the uploaded state with the crop slider, and a real iPhone are still unchecked.

## Round 3 plan (replaced by the final plan at the top)

New rows T-081 to T-085. The pending Opus review (handoff 034) then covers T-068 to T-085, and its findings start at T-086.

| Session | Tasks | Model · effort | Reason |
|---|---|---|---|
| **S4** poster | T-081 `background` token + `transform`, schema, tests, new boxes for all three formats, preview.html check | **Sonnet · medium** | Small render change with exact numbers. Schema changes are flagged here and need your OK first. |
| **S5** page restyle + desktop | T-082 neutral tokens, type, ink button, photo row with upload tile, tagline list, dark mapping. T-083 desktop stage layout. Starts from `037-prototype-r3.css`. | **Sonnet · medium** | The look is specified and proven; the work is writing it cleanly and keeping tests green. |
| inside S5 | upload tile label, empty `export-msg`, privacy line to footer | **Haiku · default** | Mechanical edits with exact text. |
| **S6** phone + states | T-084 header row, pinned stage, `cta-bar`, safe areas, landscape. T-085 every state from the list in round 2, light and dark. | **Sonnet · high** | Sticky and fixed positioning with Safari's toolbar broke twice before. |
| **S7** review | Felix: iPhone round on the live site with two real photos. Then review 034. | **Opus · high** | Milestone review as before. |

Each build session ends with screenshots at 390×700 and 1440×900 in light and dark.

---

# Round 2 (kept for reference)

## What round 2 changes compared with round 1

| Round 1 said | Round 2 says | Why |
|---|---|---|
| UI text in `system-ui`, brand fonts only in the picture | **Keep the brand fonts.** Poppins for all UI text, Mulish 900 only for the H1 | `system-ui` is Segoe on Windows and Roboto on Android, which is more generic, not less. Poppins ties the tool to uxcampeurope.org. The heaviness came from Mulish 900 on every legend and on the button, not from the typeface choice. *Verified:* legends in Poppins 500 muted 13px look calm. |
| Phone: replace the pin with a bottom bar holding a 44px live thumbnail (recommended) | **Keep the pin** (Felix's decision of 12-17), but turn it into a tinted stage and fix the button to the bottom | Round 1 criticised the pin because the tagline is too small to read, then proposed an even smaller thumbnail. *Verified at 390×700:* with compact controls, the pinned picture, all photos, all taglines and the button fit on one screen. Nothing needs to scroll under the pin any more. |
| 3 build sessions (tokens, controls, layout) | **2 build sessions** | *Verified:* about 45 lines of CSS produce the whole look. Only three small DOM changes are needed (see below). |
| Desktop: preview left, 7/5 split | Same, with numbers | *Verified at 1440×900:* stage left, 23rem controls right, picture capped at 30rem wide. The whole page fits without scrolling (today it is 1118px tall with the polish commit). |

Round 1 was right about: the ink button, surfaces instead of lines, the tagline list, upload as the fourth tile, the placeholder photos, and leaving the picture's own composition out.

## Why it feels vanilla (root causes)

1. **Mulish 900 everywhere.** H1, every legend and the button are in the poster weight. With the polish commit the H1 grew to 36px, which made it louder, not calmer. *(Visual hierarchy, H8)*
2. **No surfaces, only lines.** White page, 1px grey borders, a dashed box. Hierarchy comes from outlines, so it looks like a form. *(Common Region)*
3. **The olive slab.** The accent is 2.4:1 on white, yet it fills the biggest element on the page and needs an ink outline wherever it marks a selection. Next year's accent would need new patches. *(Von Restorff, theming)*
4. **Four looks for "pick one".** Tiles, dashed box, native radios, bordered chips. *(Similarity, H4)*
5. **Scale mismatch on desktop.** A 600×750 picture beside 90px tiles and 16px radios. The picture is shown 1.5× larger than anyone will ever see it in a feed, which exaggerates its empty areas.
6. **No stage.** The picture is a bordered rectangle on white; on phones it floats in a white slab with a shadow line, which reads as a toolbar.
7. **Placeholder photos are flat colour blocks.** Any layout looks like a wireframe with them. Judge the look with real photos only.

Small defects found on the way:
- The export info line is indented 12px. Cause: the empty `p.export-msg` is a flex item in `.step`, so the gap is added before the next item. Fix: hide it while empty.
- The privacy sentence appears twice (under the photos and under the button).
- Dark mode: the picture is a large bright block on #141414; it needs the stage too, a dark one.

## Target look (verified in the sketch)

Screenshots: `037-shots/desktop-1440-now.jpg` vs `desktop-1440-proposed.jpg`, `phone-now.jpg` vs `phone-proposed-top.jpg` and `phone-proposed-scrolled.jpg`.

**Tokens, all derived from the year config** (`ink`, `paper`, `accent`), so a new year only edits the config:

| Token | Value | Use |
|---|---|---|
| `--stage` | `color-mix(in oklab, var(--ink) 6%, var(--paper))` | the area behind the picture (warm grey for 2027) |
| `--surface` | `color-mix(in oklab, var(--ink) 4%, var(--bg))` | tagline list, upload tile |
| `--hair` | `color-mix(in oklab, var(--ink) 10%, transparent)` | separators inside the list, bottom bar edge |
| button | `--ink` fill, `--bg` text | at least 15:1 in any year |
| `--accent` | small selection marks only (✓ badge, radio dot, slider), with an ink glyph | never a large fill, so a weak accent cannot break contrast |

Dark mode maps the same names: stage and surface mix `--fg` into `--bg` instead of using paper. Not in the sketch, must be built.

**Type:** Poppins 15px body. Legends 13px, weight 500, muted. H1 Mulish 900 at 28px desktop, 20px phone. Button Poppins 700 16px.
**Shape:** radius 10 (tiles, list), 14 (button), 24 (desktop stage). One shadow only, under the picture. No borders except hairlines inside the list.

**Controls**
- Photos: four tiles in one row, the fourth is the upload tile on `--surface` (icon above a short label). After upload it becomes the selected thumbnail as today (T-076).
- Selected photo: 2px gap + 2px ink ring, small ✓ badge.
- Taglines: one grouped list, 46px rows, hairlines, selected row bold with the mark on the right. The radio inputs stay in the DOM, so keyboard and screen reader behaviour is unchanged.
- Button: ink, 52px. One info line and one privacy line below it.

**Desktop (≥900px)**
- Grid `1fr | 23rem`, gap 3rem, max width 66rem.
- Left: sticky stage, height `100dvh − 9.5rem`, radius 24, picture centred, width `min(100%, 30rem, (100dvh − 14rem) × ratio)`.
- Right: title, date, photos, taglines, button. At 1440×900 the controls end at about 60% of the stage height; that is fine, they are top-aligned with the stage.

**Phone**
- The pin stays, as the stage: full-bleed `--stage` background, no border, no shadow line, picture 34svh tall (238px at 700).
- Title shrinks to 20px, so the stage starts 60px higher.
- Button fixed at the bottom in an 80px translucent bar (safe-area inset added), so it is always in thumb reach. "Share" and "Copy hashtags" stay in the page flow below the info line.
- *Verified at 390×700 after scrolling 150px:* stage 262px, photo row, three taglines and the button are all visible together.

## What has to change besides CSS

1. A real wrapper for the phone bottom bar (the sketch uses a pseudo-element). Simplest: wrap the primary button in a `div.cta-bar`; it is `position: sticky; bottom: 0` only below 900px.
2. Upload tile label: short text for the tile ("Your photo" with a plus or upload icon). The long "Or upload your own photo" wraps to three lines.
3. `p.export-msg` hidden while empty; one privacy line removed (keep the one under the button).

Optional, Felix's call: the title "Make your UXcamp Europe 2027 share image" takes two lines on phones right beside a logo that already says UXcamp 27. "Make your share image" would fit one line.

## States the build must check (not seen in the sketch)

- Uploaded photo: tile selected, crop slider row inside the pinned stage (`--pin-extra`).
- Share button visible (real phone; the test browser has no `navigator.share`).
- Format picker switched on in config (segmented control on `--surface`).
- Phase hint, notice, error card, validator banner.
- Dark mode, landscape phone (`max-height: 559px` branch), 768px tablet, reduced motion.
- iPhone Safari: fixed bar with the moving toolbar, and in-app browsers.

## Round 2 plan (replaced by the plan at the top)

New rows T-081 to T-084. The pending Opus review (handoff 034) then covers T-068 to T-084 and its own findings start at T-085.

| Session | Tasks | Model · effort | Reason |
|---|---|---|---|
| **S4** restyle + desktop | T-081 tokens, type, button, photo row with upload tile, tagline list, dark mapping. T-082 desktop stage layout. Starts from `037-prototype.css`. | **Sonnet · medium** | The look is specified down to the numbers and already proven; the work is writing it cleanly into `css/style.css` and keeping the tests green. |
| inside S4 | upload tile label, empty `export-msg`, duplicate privacy line | **Haiku · default** | Three mechanical edits with exact text. |
| **S5** phone | T-083 pinned stage, `cta-bar`, safe areas, landscape branch. T-084 all states from the list above, light and dark. | **Sonnet · high** | Sticky and fixed positioning with Safari's toolbar is where it broke twice before. |
| **S6** review | Felix: iPhone round on the live site. Then review 034. | **Opus · high** | Milestone review as before. |

Each build session ends with screenshots at 390×700 and 1440×900 in light and dark. Passing tests are not enough (the zoom slider lesson).

## Out of scope

- New features. (The picture's composition was listed here in round 2; round 3 brings it in.)
