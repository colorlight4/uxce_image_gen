# Handoff 026 — M5 review + milestone close

- **Task IDs:** T-035, T-036, T-037, T-055, T-056 (review); milestone M5 session 4 of 4
- **Goal:** verify every M5 "done when" item against code and the live deploy; decide whether M6 can start.
- **Model that did the work:** Opus (review)
- **Context files read:** CLAUDE.md, handoffs/023–025, PLAN.md (M5, M6), SPEC.md R4/R9/R9b, TASKS.md, git diff ce6d3aa..HEAD; live site via curl.

## Result

- **Changed files:** TASKS.md (T-037 → done; T-058–T-061 added), PLAN.md (M5 ticked), this file. No code/config touched. Rebuilt the vendor validator to test reproducibility, then reverted it (tree clean).
- **Checks run + output:** `node scripts/check-config.mjs` → OK; `node scripts/check-assets.mjs` → OK (10 files); `for f in src/*.test.mjs; do node "$f" || exit 1; done` → all 18 pass.
- **Acceptance criteria met:** all four M5 PLAN items ticked with evidence (PLAN.md). T-055/T-056 re-verified; validator rebuild reproduced functionally.

## Verification detail (per review scope)

- **T-055 busy/finally (src/ui/step-download.mjs:61,102-122):** a button cannot stay disabled forever — `finally` always re-enables (`busy = false` first, so even a concurrent onChange cannot re-disable; primary re-enables unless prep has neither result nor error). No re-enable while pending: onChange sets `primary.disabled = busy`. Stale download is gone: `download()` re-reads `prep.get()`. One gap: if a `schedule()` lands between the error and the read in `finally`, `prep.get()` is null and `retry` false → primary left disabled until onChange fires with the new result — benign (button shows "Preparing image…"), self-heals ≤ 400 ms. **The race test genuinely exercises the race:** with the pre-T-055 code, line 117 `assert.ok(rp.disabled && rs.disabled)` after the mid-share `state.set` fails (old onChange set `disabled = false` unconditionally) — and the test also covers the no-result-at-rejection branch (line 122-125) via the second `state.set`.
- **T-056 line scaling (src/ui/preview.mjs:48-61):** the dark-backing + dash-alignment fix is right, but the scale constant is wrong — see T-058 (MED): `s = canvas.width/cssW` is dpr, so the rendered line is 2·k CSS px (k = canvas.width/format.width), not the claimed 2 CSS px: ~2.1 px on iPhone (accidentally right: 375·3 ≈ 1080), **0.71 px on dpr-1 desktop, 1.42 on dpr-2**. One-line fix: `s = format.width / cssW`.
- **Validator:** rebuilt from the recorded commands in /tmp/vbuild (ajv 8.20.0, ajv-formats 3.0.1, esbuild 0.28.2 — matches the header pins). Diff vs committed: **one comment line** (esbuild bakes the random mkdtemp path into `// …cfgval-XXXX/in.mjs`); code + hash byte-identical → T-060 (LOW). Hash guard covers every schema change: check-config exits 1 before validating when the sha256 of schema.json ≠ the vendor first line (verified live too: deployed hash == local). Error strings unchanged for the app banner: ajv error shape identical (`${e.instancePath||'/'} ${e.message}`), only the EvalError/CSP branch (unreachable now) was dropped; banner format untouched (src/main.mjs, src/ui/banner.mjs). No `eval`/`new Function` in anything the browser loads: vendor bundle greps clean (only `evaluated*` ajv property names); src/ has no string-arg timers, no innerHTML/document.write, no inline handlers; `style="` attributes absent — only CSSOM writes (`el.style.aspectRatio`), which style-src does not block.
- **CSP:** every directive is used and none missing — script-src 'self' (module graph is 27 .mjs files, all shipped), connect-src 'self' (config fetches), img-src 'self' blob: (SVG logo blob URL, blob exports) — but `data:` is unused → T-059 (LOW), font-src 'self' (FontFace url(assets/…)), object/base/form-action 'none' correct, no `frame-src` needed (nothing embeds).
- **Deploy (validate.yml):** check job runs config + assets + **all unit tests** before deploy; deploy is `needs: check` + main-push only. Import graph traced from src/main.mjs + src/preview-page.mjs: 27 modules, all under src/ which is copied wholesale (minus *.test.mjs, deleted); scripts/validate-config.mjs + scripts/vendor/config-validator.mjs copied explicitly; css/assets/config copied. **Nothing in _site that the app doesn't import** — handoffs/, docs, *.md, tests all 404 live; test files deleted before upload. Live curl set: index.html, preview.html, favicon.svg, robots.txt, config/active.json, scripts/vendor/config-validator.mjs all **200**; handoffs/, PLAN.md, SPEC.md, src/main.test.mjs, src/export.test.mjs all **404**; preview.html carries the noindex meta; live == HEAD byte-diff for preview.mjs, preview-page.mjs, style.css. CI (GitHub API): HEAD 0a95074 = success 2026-12-11T08:53Z (also ff73be1); the only failure in history is b68cbbc (2026-11-29, pre-M5). Deployed _site is built from HEAD, not a stale artifact.
- **preview.html:** previewCells correctness (30 cells, order, disabled-format exclusion, upload cell) is unit-tested incl. the real 2027 config; sequential rendering with bounded memory (per-cell await); error card per cell (missing assets after the figcaption, render failure in catch). OffscreenCanvas at top level → T-061 (LOW, iOS < 16.4 gets a blank maintainer page, not the core flow).
- **robots.txt:** root-allow with the honest note that it only takes effect at a domain root (correct for a project-path Pages site) and the deliberate decision not to Disallow preview.html (crawlers must see its noindex meta). Sound.

## Findings (ranked)

- **MED — T-058** (a11y math, src/ui/preview.mjs:52-54): T-056's scale is dpr, not format-px-per-CSS-px; rendered line is 2·k CSS px — sub-1px on dpr-1 desktops, not the claimed constant 2 CSS px. One-line fix.
- **LOW — T-059** (CSP minimalism): `data:` in img-src is dead surface; drop it (or fold into T-039).
- **LOW — T-060** (reproducibility): esbuild temp-path comment makes rebuilds never byte-identical + recorded command installs ranges vs pinned header; deterministic tmp name / comment strip + exact pins.
- **LOW — T-061** (preview-page only): top-level `new OffscreenCanvas` (no iOS < 16.4) sits outside the per-cell try/catch → maintainer page stuck at "Loading…". createElement fallback.
- **No action:** `.DS_Store` tracked in git (shipped? no — Pages only copies named files, live 404; ignore or untrack opportunistically with .gitignore). validate.yml ships `preview.html` only "if present" — present and 200; fine as a guard for future configs.

## Decisions

- Simplest option on ambiguity: kept the review to the M5 rows; did not re-litigate M4's T-057 device items (explicitly M6). Treated "CI green on push to main" as the GitHub API conclusion for HEAD's run, since `gh` is not installed.
- The validator reproducibility test rebuilt the vendor file then reverted it — the review must not change code; recorded as T-060 evidence instead of a "fix".
- Ticked PLAN.md M5 items only where verified from code/API/curl; the visual/browser-only checks stay in Felix's checklist below (matches the M2–M4 pattern of keeping device items in T-040/T-057).

## Do-not-touch (next session)

- scripts/vendor/config-validator.mjs (generated; hash-guarded).
- src/ui/step-download.mjs busy/finally logic (re-verified correct; T-057a device check pending).

## Open questions / risks

- T-058 leaves the grid overlay sub-1px on dpr-1 desktops **right now** — it is the only MED; fix before or during M6 (nothing in M6 depends on it, but T-040(f) re-checks overlay visibility on a phone, which was already OK).
- The M4 PLAN items "share on iOS" / "download on 4 desktop browsers" stay unticked intentionally — device checks are M6 (T-057a/b, T-040). M5 does not depend on them.

## Verdict

- **M5 done: yes** — all four M5 PLAN items verified (evidence in PLAN.md); findings are one MED + three LOW, none blocking.
- **M6 can start: yes** — T-037 done unblocks T-040; T-058–T-061 can be folded into M6 sessions (T-058 small, T-059 into T-039).

## Browser/iPhone checklist for Felix (what I could not verify from here)

1. https://colorlight4.github.io/uxce_image_gen/ on desktop Chrome + Safari + Firefox: full pick → tagline → crop → share/download flow; console filtered for "Content Security"/"Refused" (expect none); favicon in the tab.
2. Broken-config banner: temporarily break config/2027.json locally (or trust CI) → R4 banner with field-path errors, e.g. "/phases must be object" — needs eyes on the live-rendered banner text.
3. preview.html in a browser: 30 figures in 3 format groups (portrait/square/story), captions like "portrait · pre · sketching · longest tagline", upload cells with the grey checkerboard; no error cards on the live config.
4. iPhone (Safari, ideally also the Instagram in-app browser): preview canvas + the dashed 3:4 overlay at 2 CSS px (T-056/T-058 — judge visibility; also on a dpr-1 desktop before fixing T-058).
5. Phase swap on the live site: append `?phase=live` / `?phase=post` → headline/taglines/default image swap, hint chip shows the test phase.

## Suggested next step

- M6 session 1: T-038 (a11y audit) + T-058/T-059/T-061 fixes riding along; schedule T-040 (device round with Felix) once the checklist above is clean.
