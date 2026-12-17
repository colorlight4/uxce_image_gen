# Handoff 030 — M6 review + close

- **Task IDs:** T-038, T-039, T-040, T-057–T-064 (review); milestone M6, session 4 of 4
- **Goal:** Verify every M6 "Done when" item against code, handoffs and Felix's notes; fix
  MAINTENANCE.md from the maintainer test; decide whether M7 can start.
- **Model that did the work:** Opus
- **Context files read:** CLAUDE.md, handoffs/027–029, PLAN.md M6+M7, SPEC.md R8/R9/test matrix,
  docs/MAINTENANCE.md, git diff 3234100..HEAD

## Result

- **Changed files:** docs/MAINTENANCE.md (4 doc fixes), PLAN.md (M6 ticks), TASKS.md (statuses,
  T-065–T-066), handoffs/030-m6-review.md
- **Checks run + output:** `node scripts/check-config.mjs` → `OK: config is valid`;
  `node scripts/check-assets.mjs` → `OK: all 10 referenced asset files exist`; all 17
  `src/*.test.mjs` pass (17/17 wrapText subtests). Config untouched → no rebuild needed.
- **Acceptance criteria met:** all six M6 PLAN items ticked with evidence.

### Review verdicts (per the session brief)

1. **Overlay scale (T-058) — correct.** `gridCropScale(format.width, cssW)` in
   src/grid-crop.mjs:7-8; lineWidth `2·s` under transform `k = canvas.width/format.width`
   = 2 CSS px independent of dpr/preview size; test grid-crop.test.mjs:21-26 proves
   cssW×dpr combinations algebraically, cssW=0 fallback covered. Regression risk: none —
   the old (T-056) comment claiming the same was wrong; comment now correct.
2. **CSP without `data:` (T-059) — correct.** index.html:6, preview.html:6 drop ` data:`.
   `grep data:` over src/css/index/preview/validate-config → 0 hits; render pipeline
   (photo via ImageBitmap, SVG logo via blob: object URL, placeholder OffscreenCanvas or
   fallback `<canvas>`) never produces a data: URL. In-app-browser CSP behavior still
   code-read-only (unchanged from handoff 027 risk).
3. **Validator build determinism (T-060) — correct.** Fixed tmp dir `cfgval-build` (rm'd
   first), esbuild path comment stripped post-bundle (`/^\/\/ \S*in\.mjs\n/m`), pinned
   versions in the recorded command; header hash line unchanged → no schema drift.
   Two consecutive builds byte-identical (handoff 027, sha256 recorded there).
4. **Contrast tokens (T-038) — recomputed independently (12 pairs incl. badge):** light
   line 4.54, err 7.33, warn 6.39, dark line 5.34, err 6.73, warn 8.58, focus 6.39/8.74,
   checked-vs-unchecked 4.06/3.14, badge fg/bg 18.42 light, 16.75 dark — all ≥ their
   minima; matches the handoff 028 table. Badge text is ~14px bold → 4.5 min, passed.
5. **Focus restore in step-tagline.mjs (T-064) — correct, and no focus stealing.**
   `hadFocus = group.contains(document.activeElement)` is computed before
   replaceChildren (src/ui/step-tagline.mjs:27-28); focus elsewhere → `refocus` false →
   no `.focus()` call. Tested: step-details.test.mjs:52-57 (focus inside survives,
   focus outside stays null). Edge (accepted): the custom-tagline *text input* is inside
   the group, so a phase flip while typing there restores focus to a radio, not the
   input — the input is `hidden` unless taglineIndex −1; matches the "checked, else
   first" rule, logged as LOW risk.
6. **CSS alt text on `content:` (T-062) — correct.** Both `content` rules use the
   `/ ""` alt-text syntax: `.choice-image:has(input:checked)::after` (style.css:18) and
   `.choice-text:has(input:checked) span::before` (style.css:53). No other `content:`
   exists in css/ or pseudo-elements in src/ or index.html. Browser support: Chrome 77+,
   Firefox 113+, Safari 17+ — the SPEC floor is iOS Safari 16 (iOS 16.0–16.x would need
   16.4+). SUPPORTS-RISK → T-065.
7. **Badge in dark mode (T-063) — code-correct.** `.choice-image:has(input:checked)::after`
   colors: `color: var(--bg)` on `background: var(--fg)` → #ffffff on #141414 (16.75) light;
   #141414 on #f4f4f4 (16.75) dark — both pass. Not browser-verified → Felix checklist item.

### MAINTENANCE.md audit (maintainer test)

Felix's written notes were lost in the paste (`<PASTE YOUR NOTES HERE>`); per his call the
item is ticked from git evidence: the web-editor test itself is recorded — e3ab7a3
(adds tagline "Come say hi at", 2026-12-17 16:43), 868e1db (removes sketching `alt` —
validator error path exercised), reverts 3b6d479/3aff4cf (16:54). The doc was then audited
claim-by-claim against code; fixed:

- "Hover any field name" → GitHub web editor has no schema-hover; help lives in
  `config/schema.json` descriptions (VS Code shows them; the web editor doesn't).
- Validator error list → documented the two-pass behavior (schema first; cross-checks
  only after the schema passes — scripts/validate-config.mjs:64).
- Mask section → `node scripts/check-assets.mjs` phrased as a local option; the Action's
  check-assets step is what maintainers rely on (they run nothing locally).
- New-year checklist → the "search & replace 2027" step now lists `event.year`, date
  lines, hashtags and `phase.auto` dates, so a pure path replace isn't mistaken for done.

No MAINTENANCE.md claim contradicts the code after these fixes.

## Findings

- **HIGH:** none.
- **MED:** none.
- **LOW (new rows):**
  - T-065: `content: "✓" / ""` alt-text syntax needs Safari 17 (iOS 17, macOS 14);
    SPEC floor is iOS Safari 16 (iOS 16.0–16.3). On 16.x the alt-text is ignored —
    the ✓ leaks into accessible names as "check mark" again. Options: keep (iOS 16
    share/EOL by 2027, decide with Felix) or drop the alt text and give the span an
    `aria-hidden="true"` wrapper badge element instead (code, small).
  - T-066: phase flip while typing in the custom-tagline input moves focus to the
    first tagline radio (T-064 rule "checked, else first"); mild UX wrinkle, no WCAG
    failure (focus is restored into the same fieldset). Decide with Felix: keep or
    restore to the equivalent custom input.

## Verdict

- **M6 done: yes** — all six PLAN items ticked with evidence; both check scripts OK; all
  17 test files pass.
- **M7 can start: yes** — no open blockers in code or docs. T-065/T-066 are LOW and can be
  decided during M7's asset session; T-041 (real assets) is the gating task either way.

## Do-not-touch (next session)

- config/schema.json (unchanged this session; vendor hash intact).
- scripts/vendor/config-validator.mjs (byte-identical rebuild proven in handoff 027).

## Open questions / risks

- Felix browser/iPhone checks (not verifiable from code): T-062 VoiceOver reading of the
  ✓-prefixed tagline/format choices ("no check mark" expected); T-063 badge position and
  dark-mode look; overlay 2 CSS px visibility on a real phone; h2-in-legend rendering;
  :focus-visible ring look. In-app-browser CSP is still code-read-only.
- Felix decides: T-065 (Safari 16 vs alt-text syntax) and T-066 (focus target).

## Suggested next step

- M7 session 1: T-041 real assets (needs Felix's logo/fonts/masks/photos/colors), then
  T-053 (story box-overlap check with the real layout) alongside.
