# MAINTENANCE — the maintainer guide

Everything you change lives in two places: **`config/<year>.json`** (the year config) and
**`assets/<year>/`** (the asset folder). You never touch code. If a change seems to need code,
open an issue instead.

Edit in the GitHub web editor: open the file, click the pencil ✏️, edit, commit. Run nothing
locally: the GitHub Action "Check config and deploy" validates on every push and blocks a broken
deploy. Field descriptions and examples are in `config/schema.json` — GitHub's web editor shows
field help only if you install a JSON-schema extension in VS Code; the raw schema always has it.

A commit on `main` changes the live site. To look at a change first, commit it on the `dev` branch: it
appears under `/dev/` on the same address (for example `…/dev/index.html`) and leaves the live site alone.

## The config file at a glance

```jsonc
{
  "event":      { "name": ..., "startDate": "2027-05-15", "endDate": "2027-05-16", "hashtag": "#uxce{yy}" },  // identity + captions
  "phase":      { "mode": "auto" },                                    // switch times come from the dates
  "phases":     { "pre": {...}, "live": {...}, "post": {...} },        // per-phase content
  "features":   { "ownName": false, ... },                              // optional toggles
  "caption":    { "template": "{tagline} {eventName} ..." },           // copy-caption block
  "brand":      { "logo": ..., "colors": {...}, "fonts": [...], "variants": [...] },
  "images":     [ { "id": "sketching", "file": "assets/2027/photos/sketching.jpg", ... } ],
  "formats":    { "portrait": {...}, "square": {...}, "story": {...} } // sizes, boxes in px
}
```

## Common changes

### Add or change a tagline
`phases.<pre|live|post>.taglines` — add a string to the array. Tip: keep 3–5 per phase; the
tagline must read naturally before "UXcamp Europe 2027".

### Change the headline
`phases.<phase>.headline` — drawn in each format's `headline` box.

### Swap a photo
1. Add the new file under `assets/2027/photos/` (Upload file → commit).
2. Point the `images[]` entry's `file` at it, update `label` + `alt` (alt text is required, ≥ 8
   chars — it's the accessibility description).

### Change colors
`brand.colors` — edit the hex value of a token (e.g. `ink`). Boxes reference the token name, so
text color changes everywhere at once. Add a new token only if you also point a box at it.

### Replace the logo
Overwrite `assets/2027/logo.png` (keep the filename) or update `brand.logo` to the new path. PNG or
SVG both work. If the logo is one colour (e.g. white), set `brand.logoColor` to a `brand.colors`
token so the picture tints it; the page header tints it automatically.

### Swap a font
Fonts are shared across years and live in `assets/shared/fonts/`.
1. Put the WOFF2 in `assets/shared/fonts/` — **check the license allows web embedding first**.
2. Update `brand.fonts[0].file` (+ family/weight if it's a different typeface).
Boxes without an explicit `family` use `brand.fonts[0]`.

### Move/resize a text or logo box
`formats.<format>.<box>` — x/y/width/height in px on that format's canvas. The validator rejects
boxes that fall off the canvas, sit closer than 16px to an edge, reference an unknown color, or
(story only) sit inside the top/bottom 250px safe zone.

### Turn an optional feature on
`features.<name>: true` — e.g. `ownName`. It appears everywhere at once. Turning it on requires
the matching box in every enabled format (the validator tells you which format is missing one).

## What you can switch on

Everything hidden for the simple flow can be brought back from `config/<year>.json` alone — no
code change, redeploy happens via the usual commit:

| Switch | Where | Off (default) | On |
|--------|-------|---------------|----|
| `formats.square.enabled` / `formats.story.enabled` | `formats` | no format picker in the UI at all (Post only) | picker appears as a third choice; keep the format fully configured |
| `features.gridOverlay` | `features` | no dashed grid lines, no "Dashed lines…" caption on the preview | dashed 3:4 profile-grid lines + caption on the Post preview |
| `features.organizerCrop` | `features` | organizer photos use the default crop; crop controls appear only after an upload | crop controls (slider, drag, pinch, keys) on organizer photos too |
| `features.stickyPreview` | `features` (global, no per-phase value; missing = off) | the poster scrolls away with the page | the poster stays in view while the page scrolls (pinned at the top on phones, beside the controls on desktop) |
| `site.homeUrl` / `legalNoticeUrl` / `privacyUrl` | `site` (top level, optional) | no `site` block: footer shows only "A tool by <event name>", logo is not a link | https URLs; header logo links to `homeUrl`, footer shows its host, "Legal notice", "Privacy policy"; a missing URL drops just that item |
| `phases.<phase>.headline` | `phases` | picture reads tagline → logo | the headline line is drawn in each format's `headline` box |

Each format keeps its full config (boxes, mask, photo) even while disabled, so flipping `enabled`
back to true is a one-word edit.

### Adjust the copy-caption
`caption.template` — placeholders: `{tagline}`, `{eventName}`, `{eventYear}`, `{eventDateLine}`,
`{hashtags}`, `{url}`.

### Point the site at a different year
`config/active.json`: `{ "config": "config/2027.json" }` → `config/2028.json`.

## Masks

A format can have a mask PNG (`formats.<f>.mask`) drawn over the photo. The 2027 portrait picture has none: its
frame is `formats.portrait.background`. If you use one:

- **Size:** the mask must be exactly the format size (`formats.<f>.width` × `height`). It is
  stretched over the whole canvas, so a wrong size distorts it. The GitHub Action checks this
  on every push (`check-assets` step); `node scripts/check-assets.mjs` does the same locally.
- **Window:** the transparent area must match `formats.<f>.photo` exactly. Outside it the mask is
  what people see (solid brand color, or a semi-transparent scrim).
- **`brand.colors.paper`** is only the fallback fill behind anything the mask does not cover. Where
  the mask is meant to be solid, use the same color as `paper`, or the mismatch shows at the edges.

## Checklist: Set up a new year

A new year is three changes: the logo, one colour, the first and last day. Plus one picture for link previews.

1. Copy `config/2027.json` → `config/<newYear>.json` (Add file → copy → paste, in the web editor).
2. In the new file change only:
   - `brand.colors.accent`: the year colour. The picture frame is filled with it; type and logo on it are
     white (`onAccent`).
   - `event.startDate` and `event.endDate` (`"2028-05-13"`). The year, the date line ("May 13–14, 2028,
     Berlin"), the `{yy}` in the hashtags (`#uxce28`) and the phase switch times (live from 17:00 Berlin
     time the day before `startDate`, post from 17:00 on `endDate`) are all derived from these.
   - the logo: put it in `assets/<newYear>/logo.png` (or .svg) and point `brand.logo` at it. The folder does not
     exist yet: on your computer, make a folder named like the year (`2028`) with the logo in it, open `assets/`
     on GitHub, Add file → Upload files, and drag the whole folder in. Do this before step 3.
     The picture paints the logo in one colour (`brand.logoColor`). If the new logo has several colours that
     must stay, delete the `logoColor` line; the page header always shows it in black.
   - the link preview picture (what Slack, LinkedIn or WhatsApp show when someone posts the link): a JPEG of
     1200 × 630 px as `assets/<newYear>/share.jpg`. No config entry needed. Without it the link shows only text.
3. `config/active.json` → point at the new file.
4. Wait for the Action to go green, open the site, and walk through all three steps.
5. Open `preview.html` and eyeball every format × phase.

Only `brand.logo` gets a new path. Photos and the masks of the disabled formats may stay in
`assets/2027/` (do **not** search & replace "2027" in the paths: `check-assets` would fail, because those
files don't exist in the new folder). Change a photo path only if you add a new photo. Photos and taglines
may stay as they are. The portrait picture needs no mask (no `mask` = nothing is drawn over the photo).

**Very light colours.** `onAccent` is white, unless white on `accent` has a contrast below 2:1 (for example
a bright yellow like `#F2C230`); then the type and the logo turn into `ink` (black). The 2027 olive
(`#A7AB4F`) is 2.45:1 and stays white: a known, accepted decision.

**Written values win.** If you do write `event.year`, `event.dateLine` or `phase.auto` yourself, that value
is used instead of the derived one (e.g. for a date line like "May 15–16 · Berlin"). Without
`startDate`/`endDate` those three fields are required, as before.

Gotcha: keep old `assets/<year>/` folders and old configs — they cost nothing and keep old years'
links honest. `config/fixtures/` is only for tests and is never edited for a new year.

## New year: brand checklist

**Replace every year** (in `assets/<year>/` and `config/<year>.json`):
- **Logo** (`brand.logo`). Set `brand.logoColor` to `onAccent` for a logo on the year colour (or to a
  `brand.colors` token). The page header tints it automatically.
- **One colour** (`brand.colors.accent`). It appears only in the bar on top of the page and in the picture;
  buttons and rings stay black. Check that the tagline reads well on it in the picture.
- **Dates**: `event.startDate`, `event.endDate`; `event.place` if the city changes.

**May stay** (change only if you want a new look): photos (`images[]`), taglines, headlines, the other
colours (`ink`, `paper`).

**Stays the same** (`assets/shared/`):
- **Fonts** (`brand.fonts` points at `assets/shared/fonts/…`). Mulish 900 for headings, Poppins 500/700
  for text (SIL OFL). First entry = headings; the second entry's family = page text. Only touch these
  if the website's typefaces change; then follow "Swap a font" and update `THIRD_PARTY_NOTICES.md`.
- **UI icons**: built into the code.

## Checklist: Switch to recap mode

The normal case is fully automatic: `phase.mode: "auto"` flips pre → live the day before `event.startDate` at 5pm Berlin time
(May 14, 2027) and live → post on `event.endDate` at 5pm (May 16). Both are derived; `phase.auto` overrides them. Nothing to do.

Manual switch (e.g. if you want recap early, or the dates were wrong):

1. In `config/<year>.json`, set `"phase": { "mode": "post" }` (delete the `auto` block or leave it —
   it's ignored in manual mode).
2. Commit. The Action validates and deploys. Done — no code, no ceremony.
3. Verify: open the site in a private window; it should show post taglines ("I pitched at"…)
   and the post default image. Add `?phase=live` to the URL to compare against the live phase.

## Testing tools

- `preview.html` — every enabled format × phase × organizer image. Public but unlisted.
- `?phase=pre|live|post` on `index.html` — force a phase; a small "test phase" chip appears.
- The validator errors name the exact field path — read them top to bottom; they're the whole
  diagnosis. Schema errors are shown first; the deeper cross-checks (boxes, colors, feature
  boxes) run only once the schema passes — fix the first list, commit, and the next list
  appears.

## After a deploy

Every deploy stamps the commit id into the site, and the page asks for the config, schema and
validator with that id. So after a deploy visitors get the new files together, never a new config
next to an old validator; a normal reload is enough. Nothing to do for maintainers.

**If the address changes** (for example to an own domain): run the Action once more, or push any change. The link
preview takes its address from the GitHub Pages settings at every deploy. LinkedIn and others remember old previews
for days; LinkedIn's Post Inspector fetches a fresh one.

## Which version is this?

The last item in the footer (and the last line of an error screen) says for example "Version 27.52": the event year,
then the number of commits on `main`. The preview under `/dev/` counts the commits on `dev` and says "27.52-dev".
The number counts itself, there is nothing to update. To find the commit behind 27.52 (for "-dev" use `dev` instead
of `main`):

```sh
git log --first-parent --reverse --format='%h %ad %s' main | sed -n 52p
```

## If something breaks

- **Action red** — read its log: the validator output lists every problem with field paths.
- **Site loads with a red banner** — same list, in the browser. Fix the named fields, commit.
- **An image is missing** — the UI names the file; check the path in the config matches the
  uploaded file exactly (case-sensitive).
- **Fonts look wrong after a swap** — check `brand.fonts[].weight` matches the actual font file,
  and that there's no leftover `family` reference in a text box to an old family name.
