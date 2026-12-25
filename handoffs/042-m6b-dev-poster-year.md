# Handoff 042 — dev preview, Poster, new year in three changes

- **Task IDs:** T-093, T-094, T-095, milestone M6b (round 4, session 1 of 4)
- **Goal:** `dev` preview under /dev/, the 2027 picture as the Poster with white type, a config where a new year needs only logo, accent and dates.
- **Model that did the work:** Sonnet (tests for year.mjs and onAccent: Haiku, diff reviewed)
- **Context files read:** CLAUDE.md, handoffs/041, validate.yml, build-site.sh, validate-config.mjs, render.mjs, config-loader.mjs, theme.mjs, config/2027.json, MAINTENANCE.md (new year sections)

## Result

- **Changed files:** `.github/workflows/validate.yml`; `config/schema.json` + regenerated `scripts/vendor/config-validator.mjs`; `config/2027.json`; `scripts/validate-config.mjs`, `scripts/check-assets.mjs`; `src/year.mjs` (new), `src/render.mjs`, `src/theme.mjs`, `src/config-loader.mjs`; tests `src/year.test.mjs` (new), `theme.test.mjs`, and `expandConfig` wrapped around the shipped config in build-id/export/format/state/step-extras tests; `docs/MAINTENANCE.md`; TASKS.md.
- **Schema changes (only the agreed list):** added `event.startDate/endDate/place`, `formats.*.background`, `textBox.transform`, `{yy}` allowed in hashtag patterns; `event.year`, `event.dateLine`, `formats.*.mask`, `phase.auto` optional (the `allOf` "auto needs phase.auto" moved into the cross-checks). `onAccent` is a cross-check allowance, not a schema field. Validator rebuilt (had to reinstall /tmp/vbuild, the old install was broken).
- **Checks run + output:** check-config OK, check-assets OK (extra "unreferenced" hint: masks/portrait.png, as agreed), all test files pass.
- **Seen in a browser (headless Chrome, site built into one folder, root from a clone of `main` + `dev/` from this tree, served by `python3 -m http.server`):** root and `/dev/` both load, 0 × 404, every request stays in its own folder. Poster canvas 1080×1350, olive to all edges, 846 px photo window inset 54 px (the 2027 photos are still placeholders, so flat colour blocks), tagline in white Mulish capitals centred under it, white logo below. All nine taglines fit in one line (size 74, one at 64). The page text and tagline buttons keep normal spelling ("I'll be pitching at"), date line "May 15–16, 2027, Berlin". `?phase=pre|live|post` show their taglines; preview.html renders every cell with the new frame.
- **Local copy, not committed:** accent #F2C230 + 2028-03-31…04-02 → validates; year 2028, "March 31 – April 2, 2028, Berlin", #uxce28, live 2028-03-30T17:00+02:00, post 2028-04-02T17:00+02:00; `onAccent` → ink. Derived 2027 switch times equal the removed ones exactly. Missing dates without year/dateLine/phase.auto give three readable errors.
- **Not run:** a real `diff -r` of the root against the old workflow output: both use the same unchanged `build-site.sh` on the same `main` tree, so I did not compare; the GitHub workflow itself has not run.

## Decisions

- `dev` already existed locally (same commit as main, tree clean), so I just worked on it.
- `event.hashtag` stays required in the schema (not on the agreed list); 2027.json keeps `"hashtag": "#uxce{yy}"`. `expandConfig` falls back to `hashtags[0]` if it is absent.
- Reserved name `onAccent` may not also be defined in `brand.colors` (cross-check error). `background` accepts brand.colors tokens only.
- Different-year events (Dec→Jan) get "December 31, 2027 – January 1, 2028" (no one asked; one line).
- DST for the switch times uses the EU rule (last Sunday of March/October) with plain date maths, no Intl, so it is pure and identical in Node and browsers.
- Workflow: dev's own checks are re-run inside the deploy job (`continue-on-error`). If dev fails them on a push to `main`, the root is published without `/dev/` rather than failing. On a push to dev, the `check` job already stops everything. `noindex` is added with perl to `dev/index.html` and `dev/preview.html`; the step fails if the tag did not land.
- tests: shipped-config tests now pass it through `expandConfig` (the loader does so in the app).

## Follow-up fixes (before commit)

- Workflow: new step "Check main" (same three checks, `working-directory: main-src`, no `continue-on-error`) right after the main checkout. A push to `dev` rebuilds the root from `main`; if `main` is broken, nothing is deployed and the live site stays as it was.
- MAINTENANCE.md "Set up a new year": removed the search & replace of `assets/2027/` paths and renumbered (now 5 steps). Only `brand.logo` gets a new path; photos and disabled-format masks may stay in `assets/2027/`, otherwise check-assets would fail on files missing from the new folder. Change a photo path only when adding a photo.

## Known limit (T-093)

Until this workflow reaches `main`, a push to `main` runs the OLD workflow, which publishes only main, and removes `/dev/` until the next push to `dev`.

## Do-not-touch (next session)

- `config/schema.json` without rebuilding the validator; old mask PNGs (kept on purpose).

## Open questions / risks

- Workflow untested on GitHub (syntax looked fine by eye; no YAML parser here). Pages must be set to "GitHub Actions" as the source, and the `github-pages` environment must allow deploys from `dev` (environment branch rules).
- 2.45:1 white on olive is below WCAG for small text; accepted by Felix. Tagline is large bold.
- Phones: nothing viewed on a real iPhone.

## Suggested next step

- Session 2 (phone button bar) after the first push of `dev` and a look at /dev/ on the iPhone.
