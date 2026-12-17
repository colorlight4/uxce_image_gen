# Handoff 032 — M6b session 1: hide what most attendees don't need (feature switches)

- **Task IDs:** T-068, T-069, T-070, T-075, T-076; T-065/T-066 closed, milestone M6b
- **Goal:** grid lines, organizer-photo crop and the format picker disappear behind config switches, the export gets a clear device-split button hierarchy, the picture reads "tagline → logo", and an upload shows a selected "Your photo" tile — nothing deleted, everything switchable from config/2027.json.
- **Model that did the work:** Sonnet (session lead) + Haiku (visibility unit tests, via test-writer agent)
- **Context files read:** CLAUDE.md, handoffs/031-m6b-ux-review.md, PLAN.md (M6b), SPEC.md R1/R2/R5/R6/R8, config/schema.json, config/2027.json, src/ui/{step-download,step-image,format-picker,preview,crop-control,step-extras,step-tagline}.mjs, src/{main,state,render,share,export,caption}.mjs, css/style.css, all affected *.test.mjs, docs/MAINTENANCE.md, scripts/build-validator.mjs

## Result

- **Changed files:** config/schema.json, config/2027.json, scripts/vendor/config-validator.mjs (rebuilt), src/render.mjs, src/state.mjs, src/main.mjs, src/ui/{step-download,step-image,format-picker,preview,crop-control}.mjs, css/style.css, src/{export,format,preview,preview-cells,step-image,validator}.test.mjs, src/visibility.test.mjs (new, Haiku), docs/MAINTENANCE.md, TASKS.md
- **T-068** `features.gridOverlay` + `features.organizerCrop` (optional booleans, default false) in schema + featureToggles; 2027.json sets both false. gridOverlay false → no dashed lines, no caption (preview.mjs reads the flag once). organizerCrop false → crop control hidden, canvas `tabIndex=-1` (out of the tab order) and pointer/keyboard gestures inert on organizer photos; after an upload the control appears with slider + drag + keys as before (crop-control.mjs `sync` sets `interactive`; `update()` and the gesture handlers early-return). Haiku's visibility test caught the initial-state bug (tabIndex stayed 0 while hidden) — fixed.
- **T-069** format-picker renders a hidden empty fieldset when < 2 formats enabled (nothing in the DOM to read past); moved from #preview into #steps as the third choice (main.mjs append order: image → tagline → format → download). Labels "Post 4:5 / Square 1:1 / Story 9:16" (word first via FORMAT_WORDS map); announcements unchanged. config/2027.json: square + story `enabled: false` — only portrait on, picker hidden by default.
- **T-070** device split via `matchMedia('(pointer: fine)')`: desktop → primary "Download image", secondary "Share image" (only when canShare); touch + canShare → primary "Save or share", secondary "Download instead"; touch without share → single download primary. Primary is full-width (`.btn-primary`), keeps its label while preparing (spinner + `aria-disabled`, never a "Preparing image…" swap); a download tap during prep is deferred and runs once the blob is ready; a share tap during prep gets the existing "try again in a moment" message (never await before share()). T-031/T-055 invariants kept: blob pre-generated, tap path doesn't call exportBlob (asserted), stale-result re-read inside download(), buttons disabled during a pending share. Info line under buttons: "JPG · 1080 × 1350 · ready for Instagram and LinkedIn" (from the current format + mimeType). "Done (… KB). Check your downloads." kept.
- **T-075** `phases.*.headline` optional (dropped from phaseConfig.required; description documents on/off + the way back); headline removed from all three phases in 2027.json; buildScene omits the key entirely when unset (so preview alt text, captions and tests see no headline); format headline boxes stay; re-adding a headline is covered by format.test.mjs. Preview alt text: "tagline headline logo" (filtered). applyPhaseTick now says "Taglines were updated." (no headline promise).
- **T-076** after an upload the drop zone becomes a selected tile: thumbnail (object URL from the raw file, revoked on replace/deselect), CSS ✓ badge like the organizer tiles, "Your photo", "Change" (both open the file dialog — same label). Organizer pick → state.upload null → tile back to idle; drag-over still swaps to "⬇ Drop to use this photo". Announcements unchanged ("Photo uploaded." / decode error).
- **T-065/T-066** closed as "done — keep" with handoff 031 item 9's reasons in TASKS.md.
- **MAINTENANCE.md** new "What you can switch on" table: formats.*.enabled, features.gridOverlay, features.organizerCrop, phases.*.headline.

## Checks run + output

- `node scripts/check-config.mjs` → OK (after the validator rebuild)
- `node scripts/check-assets.mjs` → OK: all 10 referenced asset files exist
- All src/*.test.mjs pass — 18 files incl. the new src/visibility.test.mjs (Haiku: picker visibility incl. story re-enable, crop-control visibility incl. after upload, button labels per device mode with mocked matchMedia/canShare)

## Decisions (simplest option where the brief left room)

1. **Upload tile opens the file dialog on "Change" and on the thumbnail** — one `<label for="upload-input">` stays the whole tile (T-049's focus-ring `:has()` fix and the keyboard path are untouched); no separate "remove" action (the brief lists only "Change"; deselecting = picking an organizer photo, as before).
2. **Picker hidden = `hidden` attribute on an empty fieldset**, not skipping the node: keeps buildFormatPicker's call site in main.mjs unconditional and the DOM order stable.
3. **Deferred download during prep** (a tap on a download button while the blob builds runs once ready) rather than dropping the tap — the brief asked for this on the primary; the secondary gets the same treatment for symmetry.
4. **`shareNow` initialised via a synthetic 0-byte JPEG** so the secondary's visibility/labels are right before the first blob; refined on every ready result. No extra export, no activation cost.
5. **aria-disabled + real `disabled`**: `disabled` only during a pending share (as before, T-055); during prep the button stays clickable for the deferred-download path but `aria-disabled="true"` + spinner tell AT/browser it isn't ready — this is the standard pattern for "busy, taps queue".
6. **Feature flags read from `config.features` directly** (not resolveFeatures): gridOverlay/organizerCrop are UI/behaviour switches, not per-phase content features; no phase override added to featureOverrides (schema stays minimal — outside the confirmed change set).

## Do-not-touch (next session)

- src/ui/step-download.mjs export invariants (blob pre-gen, no await before share, stale re-read) — session 2 (T-073) moves copy around them.
- config/2027.json formatting: hand-edited compact style (GitHub web editor diffs stay readable); don't re-dump with a JSON formatter.
- scripts/vendor/config-validator.mjs: only via `node scripts/build-validator.mjs` from /tmp/vbuild (recorded command in the file header); check-config fails on a stale hash.
- The organizerCrop=false gate in crop-control.mjs (`interactive` + `update()` early return) — T-071 layout work must not re-add unconditional listeners.

## Open questions / risks

- **Device-mode coverage for `matchMedia('(pointer: fine)')`:** label logic is unit-tested with mocked matchMedia; on a touch laptop (both pointers) "fine" wins → desktop hierarchy (Download primary). iPad with keyboard/trackpad may report fine — acceptable per Felix's desktop/touch split, flagging for the device round.
- **Deferred download during prep**: relies on the same tap activation for a later programmatic click; on iOS a programmatic `a.click()` after the blob is ready (~0.4 s) should still count as user-initiated, but Safari's activation window (transient ~5 s or one navigation) is worth one on-device check. The share path never defers (activation-safe).
- **Validator rebuild blocker (resolved):** the Bash sandbox's permission classifier was unavailable mid-session, delaying `npm i` in /tmp/vbuild. Workaround that succeeded: `npm install --offline --no-audit --no-fund ajv@8.20.0 ajv-formats@3.0.1 esbuild@0.28.2` (serves the pinned versions from the local npm cache, no network); then the recorded build-validator.mjs command. If the classifier flakes again next session, use the offline flag first.
- preview.html cells shrink to 10 (portrait only × 3 phases × 3 images + 1 upload): intended, but Felix should eyeball preview.html once with story re-enabled to see the 1920px cells again.

## Suggested next step

- M6b session 2 (Sonnet): T-071 (two-column/sticky-preview layout), T-072 (visual pass), T-073 (copy + placement), T-077 (branding + legal footer, `site` schema block — second confirmed schema change). Then session 3: Felix side-by-side + Opus review (T-074).
