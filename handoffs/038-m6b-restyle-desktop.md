# Handoff 038 — M6b restyle + desktop stage

- **Task IDs:** T-081 (restyle), T-082 (desktop stage), milestone M6b, session 4 of 6
- **Goal:** calm, neutral page (soft grey surfaces, quiet type, one ink button); on desktop the picture sits left on a stage with the controls beside it; exported picture unchanged.
- **Model that did the work:** Sonnet (Haiku for the three markup edits; its diff was reviewed)
- **Context files read:** CLAUDE.md, handoffs/037 (Decision, Plan, Target look, What has to change), 037-prototype-r3.css, PLAN.md M6b, css/style.css, step-image.mjs, step-download.mjs, step-tagline.mjs

## Result

- **Changed files:** css/style.css (rewritten in place, old rules replaced), src/ui/step-image.mjs, src/ui/step-download.mjs, src/step-image.test.mjs, src/visibility.test.mjs, PLAN.md (M6b "Done when"), TASKS.md (T-081, T-082 added and done). Untouched: render.mjs, config/2027.json, config/schema.json, assets/.
- **Checks run + output:** `check-config` → OK; `check-assets` → OK (12 files); every `src/*.test.mjs` → pass.
- **Acceptance criteria met:** see "What I saw" below. Not done: real iPhone, VoiceOver (see open questions).

### What changed
- **Tokens:** `--stage`, `--surface`, `--hair` from `--ink` and `--bg` as in the sketch (5/4/9 %); dark mode mixes `--fg` into `--bg` (9/7/12 %). Plain hex fallbacks for browsers without color-mix. Radius 10/14. One shadow (`--shadow-pic`), only on the picture. `--shadow-sm` removed.
- **Type:** body 15px Poppins; H1 Poppins 700 (20px phone, 24px desktop); legends 13px/500/muted. No `font-family: var(--font-heading)` in the page chrome any more (fonts still load for the picture).
- **Button:** `.btn-primary` now only adds size/shape on top of `.btn` (ink fill, `--bg` text): 52px, radius 14, 700. No accent.
- **Photos:** one 4-column grid on the fieldset; `.choices.photos` is `display: contents` so the upload tile is the fourth cell. Selected = 2px gap + 2px ink ring, no ✓. Uploaded tile: thumbnail with the same ring, "Change" below; "Your photo" is visually hidden there (screen readers only) because the 82px tile has no room for two text lines.
- **Taglines:** one list on `--surface`, 46px rows, hairlines, rounded outer corners; selected row bold + accent 22 % tint + ink check (a label `::after`). The radio is the normal invisible-but-focusable `.choice input`; the old visible-radio override is deleted. Focus ring is inset on the row.
- **Footer:** no top border, 13px, muted links with a hairline underline.
- **Desktop (≥ 900px):** grid `1fr | 22rem`, gap 3.5rem, max 66rem; sticky stage in column 1 (radius 28, `100dvh − 9rem`, min 26rem, flex-centred), title and controls in column 2 centred by two `1fr` rows. Picture width `min(100%, 32rem, (100dvh − 14rem − --pin-extra) × ratio)`. Phone rules (pin, `--pin-h`) not touched, only their colours and the side padding (1.25rem to match `main`).
- **Markup (Haiku):** idle label "Your photo", file input `aria-label="Upload your own photo"`; privacy line under the photos removed; `p.export-msg` (and the in-app fallback's status) is `hidden` while empty. Tests added in step-image.test.mjs and visibility.test.mjs.

### What I saw (headless Chrome 1440×900 and 390×700, light and dark, plus an uploaded-photo run)
- **1440×900 light:** `scrollHeight` 900 = viewport, no scroll. Stage 608×756 at x 212, picture 512×640 centred in it, controls column at x 876. Button 52px tall at y 566–618, fully visible. Info line starts at x 876 = button x (indent bug gone). Visible text is Poppins only; the accent shows only as the selected row tint (and the slider after an upload).
- **1440×900 dark:** stage `#282828`, surfaces `#242424` on `#141414`; text `#f4f4f4`/`#b5b5b5` (> 7:1); button is a light fill with dark text; selected photo has a light ring, selected row has a dark olive tint + check. All visible.
- **Uploaded (desktop):** upload tile shows the thumbnail with the ring and "Change"; zoom slider appears under the picture inside the stage; picture shrinks via `--pin-extra`, page still does not scroll.
- **Keyboard:** Tab order is logo → photo group → upload tile → tagline group → Download → Share → footer links. ArrowDown in the tagline group moves to the next row and checks it. Focus rings visible on a photo tile, the upload tile, a tagline row and the logo link (button uses the existing `.btn` ring).
- **390×700 light/dark:** pinned stage (grey, no shadow line), four tiles in one row (82px), grouped tagline list, tint and check visible. The button is below the fold (705px): that is session 5 (cta-bar).
- **Touch targets:** rows 46, tiles 82, primary 52, secondary and footer links 44 (unchanged CSS).

## Decisions

- Ink = `--fg` for the button, rings and check, not `--ink`, so they invert in dark mode. Surfaces use `--ink` in light mode as the sketch says.
- The sketch hid the privacy line (`.export-info + .export-info`). Per the brief it stays under the button, so both info lines show.
- Added `- var(--pin-extra)` to the desktop picture cap so picture plus zoom slider stay inside the stage after an upload (0 otherwise, so the spec formula holds by default).
- Desktop paddings trimmed (`main` bottom 0, footer bottom .5rem) so the page is exactly 900px tall at 1440×900. At 1440×800 it will scroll a little (stage min 26rem); not tested.
- The phone pinned bar changed its background to `--stage` with a hairline instead of the shadow, otherwise layout is as before.
- `.choice-text` (look variants) and `.choice-format` keep their bordered style, only radius/tokens changed (format picker redesign is out of scope).
- Docs: PLAN.md M6b "Done when" updated for the three decisions (desktop preview left/controls right; ink button; privacy note once, under the button).

## Do-not-touch (next session)

- `--pin-h`, `--pin-extra`, the sticky `#preview` base rules and the `max-height: 559px` branch: session 5 owns them.
- render.mjs, config, schema, assets.

## Open questions / risks

- `.choices.photos { display: contents }` on a `role="radiogroup"`: Safari 16+ should keep the role, but check with VoiceOver that the group is still announced ("Organizer photos, radio group").
- `p.export-msg` toggles `hidden` together with its text. Some screen readers do not announce text that appears in a region at the moment it is un-hidden. Check "Saved. Post it with …" is read by VoiceOver after a download.
- The upload input's accessible name "Upload your own photo" differs from the visible "Your photo" (WCAG 2.5.3 label in name: the visible words are not a prefix). Brief asked for it; consider "Your photo, upload your own" if a checker complains.
- The 4-column grid uses all photos plus the upload tile; with more than 3 organizer photos tiles wrap onto a second row (fine, untested).
- Not checked: real iPhone, Firefox/Safari desktop, 768px tablet, 1280×720 desktop.

## Suggested next step

- T-083/T-084 (session 5): phone header row, pinned stage, `cta-bar`, safe areas, landscape, all states.
