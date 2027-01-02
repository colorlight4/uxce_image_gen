# PLAN — milestones

Deadline context: 2027 ticket release is Q1 2027 (Felix, answer 5b). M0–M5 land before end of 2026;
M6–M7 in Q1 2027 after real assets arrive. Real asset delivery gates M6 polish, not M0–M5.

## M0 — Setup & spec (this session)

Files: SPEC.md, ARCHITECTURE.md, config/schema.json, config/2027.json (placeholders),
config/active.json, PLAN.md, TASKS.md, CLAUDE.md, docs/MAINTENANCE.md, PLAYBOOK.md,
.claude/agents/*, handoffs/_TEMPLATE.md, CI workflow, scripts/check-config.mjs +
check-assets.mjs + vendored ajv bundle, placeholder assets.

**Done when:**
- [x] `node scripts/check-config.mjs` → OK
- [x] `node scripts/check-assets.mjs` → OK
- [x] CI workflow file present (validate → deploy on main)
- [x] Every doc lists its acceptance criteria
- [x] Placeholder assets in place (transparent 1×1 masks, solid-color JPEGs, Inter Bold OFL, logo SVG)

## M1 — Config + validator in browser + render core (one format: portrait)

**Done when:**
- [x] `index.html` loads config, validates in browser, shows banner on invalid config (tested via a
      temporary local edit; nothing broken ships on main). *(M1 review found the banner invisible —
      fixed in T-045, commit b68cbbc; regression test src/main.test.mjs passes — ticked in the M2
      review, handoff 011.)*
- [x] Portrait preview renders photo (organizer image) → mask → tagline → headline → logo at
      correct boxes from config
- [x] `?phase=live` swaps headline/default image/taglines; hint text shows the test phase
- [x] Export produces a 1080×1350 JPEG < 5MB, opens in Preview/Photos
- [x] Handoff file + TASKS.md updated

## M2 — Image input: upload, HEIC, EXIF, pinch

**Done when:**
- [x] Upload via file input + drag-drop works on desktop and iOS Safari *(Felix, on device — handoff 011)*
- [x] EXIF-rotated portrait photos render upright (tested with a real iPhone photo) *(Felix, on device)*
- [x] Undecodable HEIC shows the clear error message, no crash *(Felix, on device)*
- [x] Pan (pointer drag) + pinch zoom + zoom slider + keyboard arrows all adjust the crop *(Felix,
      on device. M2 review: pinch anchor is off by the box-vs-canvas centre offset — fix in T-047.)*
- [x] Huge images downscale to ≤ 4000px edge silently *(Felix, on device)*
- [x] Handoff file + TASKS.md updated *(handoffs 007–011; T-047–T-049 rows added)*

## M3 — Formats + phases + optional features

**Done when:**
- [x] Square + story render/export correctly; format switch re-renders live *(logic verified:
      src/format.test.mjs — per-format export dims, crop round-trip; one render path for
      preview+export. Visual/on-device pass open → T-051, handoff 019)*
- [x] Story boxes respect the 250px safe zone (config check already enforces; verify in render)
      *(enforced top+bottom by scripts/validate-config.mjs:44-49; tested src/format.test.mjs:47-48;
      render draws only at config boxes)*
- [x] `phase.mode: auto` resolves by date (unit-tested pure function with mocked dates) *(src/
      state.test.mjs: boundaries ±1 ms, fixed modes, ?phase= override, phasePatch keeps photo/
      texts/variant and resets only what belongs to the old phase; ticker wiring in main.mjs
      review-verified — handoff 019 finding 5 notes no test harness for it)*
- [x] Each optional feature (ownName, roleCompany, sessionTitle, customTagline, variants, caption)
      can be switched on via config and the UI appears/disappears without errors — verified once
      each with a temporary local config edit, then all off again for ship *(show/hide incl.
      per-phase overrides unit-tested against config/fixtures/all-features.json; shipped config
      shows no optional input anywhere, scene identical — tested. The real-browser temp-edit pass
      is the T-051 device checklist, handoff 019)*
- [x] Handoff file + TASKS.md updated *(handoffs 014–019; review rows T-051–T-054 added)*

## M4 — Share/download + in-app browser handling

**Done when:**
- [ ] Share sheet works on iOS Safari (real device) *(logic verified: blob + File exist before the tap,
      tap handler awaits nothing before `share()` — tested src/export.test.mjs:39-46; device item
      moves to M6 → T-057a)*
- [ ] canShare false → download works on desktop (all 4 browsers) *(download path unit-tested incl.
      secondary "Download instead"; 4-browser pass is M6 → T-057b)*
- [x] Instagram/LinkedIn in-app browsers show the fallback panel (unit-tested; device check open) with "Open in browser" + copy link
      *(panel replaces step 3 entirely: no export, no share/download buttons, no Look/caption —
      tested src/export.test.mjs:65-89; UA tokens are hand-written, real-device check → T-057c)*
- [x] Blob is generated before the share tap (no activation-burning work on tap)
      *(createPreparer rebuilds 400 ms after the last state change; `onChange` builds the `File` at
      ready time; tap asserts exportBlob is not re-called — src/export.test.mjs:44-45. One latent
      race (state change mid-share) filed as T-055, not a blocker)*
- [x] Handoff file + TASKS.md updated *(handoffs 020/021; T-055–T-057 added by the M4 review)*

## M5 — preview.html + CI + deploy

**done when:**
- [x] preview.html renders every enabled format × phase × image *(cells verified: previewCells
      unit tests 30 = 3 formats × 3 phases × 3 images + 3 upload cells, phase-major, disabled
      formats excluded — src/preview-cells.test.mjs:59-76; sequential per-cell render with
      per-cell try/catch error card — src/preview-page.mjs:39-61; live page serves the HEAD
      preview-page.mjs byte-identical. Visual look in a browser → Felix checklist, handoff 026)*
- [x] CI green on push to main; deploy to Pages works (first deploy done) *(GitHub API: run for
      HEAD 0a95074 success 2026-12-11, ff73be1 success; the 2026-11-29 failure is pre-M5 b68cbbc.
      validate.yml: check job runs check-config → check-assets → all src/*.test.mjs, deploy job
      needs check + main-push only; live = HEAD for index/preview/css/preview.mjs/preview-page.mjs;
      live curl set all 200/404 as specced, handoff 026)*
- [x] `robots.txt` + noindex on preview.html; favicon present (self-hosted) *(robots.txt
      root-allow with honest path limitation note; noindex meta verified in the live
      preview.html; favicon.svg self-hosted, referenced in both pages, 200 live)*
- [x] Handoff file + TASKS.md updated *(handoffs 023–026; T-035/T-036/T-037 done; review rows
      T-058–T-061 added)*

## M6 — A11y/privacy audit + device tests + MAINTENANCE.md

**Done when:**
- [x] Keyboard-only full flow passes on desktop — handoff 028 tab-order audit + Chrome keyboard check by Claude, 2026-12-17
- [x] Test matrix (SPEC) executed by Felix on real devices; findings triaged — device round passed, Felix 2026-12-17 (T-040/T-057/T-051)
- [x] MAINTENANCE.md reviewed against a real config edit done by the maintainer (not by Claude)
      *(Felix's web-editor test is recorded in git — commits e3ab7a3/868e1db (tagline added; alt
      removed to see the validator error) + reverts 3b6d479/3aff4cf, 2026-12-17; his written notes
      were lost in the paste. Session-4 audit of every doc claim against code fixed the provables:
      hover-help is schema-file-only (GitHub web editor has none), validator runs cross-checks
      only after the schema passes, Action-not-local wording, new-year search&replace hint.)*
- [x] WCAG spot-check (handoff 028 contrast table + 029 leftovers): contrast, focus, targets ≥ 44px, reduced motion, live region
- [x] Handoff file + TASKS.md updated *(handoffs 027–030; T-058–T-064 done; M6 review rows
      T-065+ added where needed)*

## M6b — UX iteration: v0 layout and feel (before M7)

Goal: the generator looks and reads like the 2026 v0 prototype (two columns, one obvious button,
little chrome, brand accent) while keeping every M1–M6 capability. Nothing is deleted: extra
controls are switched off by config or shown only when needed. Review: handoffs/031-m6b-ux-review.md.

Sessions: S1 Sonnet (T-068–T-070, T-075, T-076, handoff 032) · S2 Sonnet (T-071–T-073, T-077, handoff 033) ·
S3 Felix side-by-side check, then Opus review (T-074, handoff 034).
Final round (2026-12-25, `dev`): S1 T-093–T-095 (handoff 042) · S2 T-096, T-097 (handoff 043) · S3 T-098–T-102 (handoff 044) ·
S4 Opus review + T-103 (handoff 045): nothing in the review blocks the merge into `main`; T-104 (HIGH, tests block documented
config edits) fixed afterwards; open for Felix: T-112 (in-app browser panel).

**Done when:**
- [ ] With the default config, nothing appears before the first choice except title, subtitle,
      preview and the preview; the format switch (if ≥ 2 formats enabled) is the third choice in the controls
- [ ] One format enabled → no format picker in the DOM; `features.gridOverlay: false` → no dashed
      lines and no grid caption; `features.organizerCrop: false` → no zoom slider or drag on
      organizer photos, crop controls appear after an upload (unit-tested)
- [ ] Desktop ≥ 900 px: preview left on a sticky stage, controls right (decision 037, 2026-12-18), CTA visible without scrolling at 1440×900
- [ ] Phone (390 px): preview stays visible (sticky, ≤ ~40vh) while choosing photo and tagline, no
      horizontal scroll, CTA reachable one-handed
- [ ] Picture reads as one sentence, tagline → logo, in all three phases (headline optional, T-075)
- [ ] After an upload the picker shows a selected "Your photo" tile with "Change" (T-076)
- [ ] Primary button label does not change while the image is being prepared
- [ ] CTA hierarchy per Felix's decision (handoff 031): one full-width ink primary (not accent, decision 037), share/download
      secondary; download info line under the CTA; privacy note once, under the CTA (the upload tile has no room for it)
- [ ] CTA text contrast ≥ 4.5:1, or ≥ 3:1 with ≥ 18.7 px bold; focus, 44 px targets, keyboard flow
      and live-region announcements unchanged from M6
- [ ] Schema additions (`features.gridOverlay`, `features.organizerCrop`, optional `phases.*.headline`) documented in
      schema descriptions + docs/MAINTENANCE.md; check scripts + all tests pass
- [ ] Logo top left links to the website; footer shows owner, website, legal notice and privacy
      links from the optional `site` config block; no external requests added (T-077)
- [ ] Felix compared v0 and the new build side by side on iPhone + desktop
- [ ] Handoff files + TASKS.md updated

## M6c — New look "Leise" (before M7)

Goal: the page gets the look Felix approved on 2027-01-01. On phones you swipe through finished posters; on desktop everything
sits next to the poster; an own photo is moved only after a tap on "Move or zoom photo".

Sessions: S1 T-119–T-123 (handoff 050) · S2 review and iPhone round · S3 T-125 (handoff 052).

**Done when:**
- [ ] 390×664 and 390×753 (34 px safe area): poster, photo row, hashtag row and button visible without scrolling;
      375×667 and 320×568: nothing overlaps; the page never scrolls sideways
- [ ] Swiping changes the text; the saved file has the text and the crop shown
- [ ] The photo moves only in the move mode; opening and closing it moves the photo row by 2 px at most; "Done" and Escape end it
- [ ] 1440×900 fits without scrolling; 1280×720 and 667×331 are usable
- [ ] All three phases, forced colours, reduced motion and preview.html still work; check scripts and tests pass
- [ ] Felix checked swiping, move and pinch, Safari's toolbar and sharing on the iPhone

## M7 — Launch + phase-switch rehearsal

**Done when:**
- [ ] Real assets (logo, fonts, masks, photos, colors) in place; placeholder font license note
      resolved (OFL fallback confirmed if the brand font can't ship)
- [ ] pre→live rehearsal executed on production per MAINTENANCE.md (date: before 2027-05-14 17:00)
- [ ] live→post rehearsal executed (or documented as a plan if timing is tight)
- [ ] URL communicated (repo Pages URL; custom domain decision at launch per answer 8c)
- [ ] Post-event: switch `phase.mode` to `"post"` once (documented one-liner), verify live
- [ ] Handoff file + TASKS.md updated
