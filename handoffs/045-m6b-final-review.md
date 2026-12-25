# Handoff 045 — M6b final review (T-093 to T-102) before the merge

- **Task IDs:** T-103 (known bug), review of T-093–T-102, findings from T-104 on; milestone M6b (final round, session 4 of 4)
- **Goal:** find what would hurt visitors or next year's maintainer before `dev` goes into `main`; fix the small things, list the rest.
- **Model that did the work:** Opus
- **Context files read:** CLAUDE.md, SPEC.md, PLAN.md (M6b), handoffs/042, 043, 044, `git diff main...dev`

## Progress (written as the session goes; all points done)

| Point | Result |
|---|---|
| T-103 footer behind the bar | **Fixed** (src/ui/step-download.mjs, test in visibility.test.mjs). Headless Chrome 390×664 without safe area → 390×753 with 34 px, no reload, scrolled to the end: `--bar-h` 149px (129px before the fix), footer ends at 603.75, bar starts at 604 |
| 1 Deploy | **Nothing that blocks the merge.** The deploy job's steps were run locally against throwaway clones. Push to dev with today's main: root is byte-identical to the old workflow's build, plus `dev/`. First push to main after the merge: root = new look, `dev/` = same code with noindex, each its own build id. Broken main + push to dev: 'Check main' stops, nothing is published, the live site stays. dev broken (bad config, or a file the build needs is gone) + push to main: root is published without `/dev/`. dev deleted: skipped, root fine; `/dev/` stays online until the next push to main. Read, not run: queued deploys always check out the newest main and dev, so a cancelled queued run loses nothing. **Not checked** (no gh here): the run on GitHub itself and whether the `github-pages` environment allows `dev` |
| 2 New year | **Works with exactly the three changes** (copy of the repo, 2028-05-13/14, #F2C230, own SVG logo, active.json switched): checks and all tests green; page shows 'May 13–14, 2028, Berlin', #uxce28, black type and logo on yellow; looked at 1440×900 and 390×753. Found: T-104 (HIGH, not fixed), T-105 and T-106 |
| 3 year.mjs | **Nothing found.** New Year event ('December 31, 2027 – January 1, 2028', tag from the first day), one-day event, 1 March, both clock changes correct. Every day 2026–2040 compared with the real Berlin time (Intl): 17:00 on the right day, 0 of 5479 wrong, same result with the computer in Auckland and Los Angeles. Phase flips exactly at the switch second. Hand-written year, dateLine, hashtag and phase.auto win |
| 4 Config errors | endDate before startDate and an unknown colour name were already clear. **Fixed** T-107 (missing endDate gave three misleading errors; wrong date, colour code, field name or value gave validator jargon) and T-108 (broken JSON or a wrong name in active.json gave a Node stack trace in the Action log). The page shows a readable banner with the same text at 390 and 1200 px |
| 5 Caching | **Nothing that blocks the merge.** Real two-deploy run in Chrome (main's build, then this build, 10-minute cache headers): a visitor with everything cached gets the complete new set (css, code, config, schema, validator all from the new build id), no banner, no mix. Leftover from the old index.html for up to 10 minutes: only the dark theme-color meta (dark-mode phones). If the deploy lands inside the split second of a page load, the old page fails once and a reload fixes it (already so on main). **Fixed** T-109 (what that visitor reads) |
| 6 Accessibility | Keyboard: logo, (own photo: picture, zoom), photo, upload, line, hashtags, main button, share, footer; every stop has a 3 px ring and none is hidden behind the pinned picture or the bar (1440×900, 1280×720 and 390×664 with own photo). Full run by keyboard up to 'Saved' works. Names of radios and upload are right (also 'Your photo, selected. Change photo'). Grey text 7.46:1 on white, 6.66:1 on the grey stage. Reduced motion: no animation or transition left. 200% text at 390 px: no sideways scrolling, everything reachable; the picture and the bar then leave about 290 px to scroll in, and 'Upload' is slightly wider than its tile (accepted, not a finding). **Fixed** T-110 (forced colours: chosen line and photo were not recognisable) and T-111 (picture description). Not checked: a real screen reader, a real Windows high-contrast PC |
| 7 In-app browsers | Good enough to merge. The notice is in the first view (390×664, both user agents), its link jumps to the instructions and 'Copy link', and nothing covers them. Improvement described in T-112, not built |
| 8 Leftovers | No dark-mode text left and no CSS class without a user. **Fixed** T-113 (dead rule, unused `--on-accent`/`pickOnAccent`, two old comments, 'sharepic' in README, SPEC and ARCHITECTURE). Left on purpose: 'sharepic' twice in config/schema.json (title and description), because any schema change needs a validator rebuild; do it with the next real schema change |
| Final checks + three viewports | check-config OK, check-assets OK, 24 of 24 test files pass. Headless Chrome after the fixes, with a stock photo, an own photo and after saving: 1440×900 (no scrolling), 390×753 with 34 px safe area (footer 603.75, bar 604), 375×553 (button fully visible, footer ends at the bar); no console errors, no sideways scrolling |

## Findings

**HIGH, fixed afterwards**

- **T-104: documented config edits block the deploy.** 9 test files read the live `config/2027.json` and expect today's
  values (for example src/state.test.mjs:8, src/visibility.test.mjs:30, src/format.test.mjs:9). Tried one edit at a time in a copy: `phase.mode: "post"` (the
  "Switch to recap mode" checklist), new event dates, Story or Square on, dashed lines/crop on, caption/own tagline on, and
  a very light accent all pass check-config, then a test failed with a bare AssertionError and nothing is published. New
  taglines, headline, a normal accent, no `site`, no `logoColor` are fine. A 2028 config is not affected (the tests never read it).
  Already so on `main` (checked with the same kind of edits), so the merge does not make it worse.
  **Fixed** ("M6b final 5"): unit tests read the copy in config/fixtures/; in a temporary copy each edit above, plus
  phase.mode "live" and other taglines, passes both checks and all tests; a missing endDate still fails check-config.
  Proposal was: copy today's config to `config/fixtures/2027.json` and point the tests at it; keep brand-paths, build-site and
  the two check scripts on the live config. About 9 one-line changes, no change for visitors.

**MED, fixed**

- **T-107** scripts/validate-config.mjs: a missing endDate gave three errors asking for year, dateLine and phase.auto; now one that
  names the missing date. Wrong dates, colour codes, unknown field names and values now say what was written and how to write it.
  New rule: one date without the other is always an error (before, it passed if the three other fields were written by hand).
- **T-108** scripts/check-config.mjs: a missing comma or a wrong file name in active.json ended in a Node stack trace; now one line
  with file, line and column.
- **T-110** css/style.css: in forced colours (Windows high contrast) the chosen photo and line were not marked and the header logo
  was invisible. New `@media (forced-colors: active)` block; the normal look is unchanged.

**LOW, fixed**

- **T-105** scripts/check-assets.mjs: crashed when `assets/<year>/` does not exist (dates changed, files still in the old folder).
- **T-106** docs/MAINTENANCE.md: how to create the new year's folder in the web editor, what to do with a logo in several colours,
  `/dev/` as a place to try changes, the at-a-glance block and mask section still described the old setup, an outdated contrast check.
- **T-109** src/ui/banner.mjs: if a file fails to load (a deploy in the same second), visitors read "The config is not valid. Fix them
  in the config file"; now "The page could not be loaded. Reload it." The heading was also hidden on phones.
- **T-111** src/ui/preview.mjs: screen readers heard "I'll be pitching at logo"; now "I'll be pitching at UXcamp Europe".
- **T-113** leftovers, see point 8.

**LOW, not fixed (changes the look)**

- **T-112** src/main.mjs:45, src/ui/step-download.mjs:37: in Instagram/LinkedIn the way out sits below all steps, although the picture cannot be
  saved there. Proposal: put the fallback panel (instruction + "Copy link") where the notice is now and drop the one at the end. Its
  heading "Open in your browser" also looks like body text there; give it the step-heading style.

## Result

- **Changed files:** src/ui/{step-download,banner,preview,step-image}.mjs, src/theme.mjs, css/style.css, scripts/{validate-config,check-config,check-assets}.mjs,
  tests (visibility, validator, main, theme), docs/MAINTENANCE.md, README.md, SPEC.md, ARCHITECTURE.md, PLAN.md, TASKS.md. Committed ("M6b final 4"; T-104 in "M6b final 5"). The year config is unchanged; the workflow only changed for T-114 (addendum).
- **Checks run + output:** see the last row of the table.

## Do-not-touch (next session)

- The `{ box: 'border-box' }` option on the bar's ResizeObserver (T-103).

## Open questions / risks

- The `github-pages` environment on GitHub must allow both `main` and `dev`; if /dev/ is online, it does.
- If `dev` is deleted (GitHub can do that automatically after a merge), /dev/ stays online until the next push to `main`.
- T-103 and T-110 were seen in headless Chrome only, not on the iPhone or a Windows PC.

## Suggested next step

- Merge `dev` into `main` and look at the live page once.

## Addendum — T-114 (readable version)

- "Version 27.52" = event year + commits on the branch (`--first-parent`), "-dev" on the preview. scripts/build-site.sh takes the number as
  optional third argument and writes `version` into build-id.json; boot.mjs puts it on `<html data-version>` (no extra request); the footer
  (last item), the config banner (last line) and boot.mjs's own load error show it. Local server: left out everywhere.
- validate.yml (approved by Felix): `fetch-depth: 0` on main-src and dev-src, the count passed to both builds. Nothing else.
- One addition: a config without `startDate` (allowed by the schema) uses `event.year`, otherwise the build would stop on a valid config.
- Until this is merged, the root is built by main's old script, which ignores the number: only /dev/ shows a version.
- Seen in headless Chrome from a local build of root + dev/ (27.46 and 27.52-dev): 1440×900 no scrolling; 390×753 two footer rows; 360×640 two rows
  on the root, on dev/ the version wraps to a third row as a whole; the footer ends at the bar each time. Both error screens end with the version.
- Tests: build-site with/without the number, footer and banner with/without a version. Not checked: the run on GitHub.
