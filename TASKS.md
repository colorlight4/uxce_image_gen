# TASKS

Status: todo | doing | review | done. Update this file every session (PLAYBOOK rule).

| ID | Milestone | Task | Deps | Effort | Model | Why this model | Status |
|----|-----------|------|------|--------|-------|----------------|--------|
| T-001 | M0 | Write SPEC.md from requirements + answers | — | M | Opus | Requirements synthesis, scope decisions | done |
| T-002 | M0 | Write ARCHITECTURE.md (stack, modules, rejected alternatives) | T-001 | M | Opus | Architecture decisions | done |
| T-003 | M0 | config/schema.json — every field described + examples | T-001 | M | Opus | Schema is the maintainer-facing contract | done |
| T-004 | M0 | config/2027.json + active.json with placeholder values | T-003 | S | Sonnet | Transcribing decisions into JSON, small layout choices | done |
| T-005 | M0 | scripts/check-config.mjs (schema + cross-checks, CI + browser) | T-003 | M | Sonnet | ajv integration + error-message design | done |
| T-006 | M0 | Vendor ajv 2020 bundle (esbuild, Node+browser) | T-005 | S | Haiku | Mechanical bundling, exact commands recorded | done |
| T-007 | M0 | scripts/check-assets.mjs (referenced files exist, orphan warning) | T-004 | S | Haiku | Mechanical fs walk, spec already fixed | done |
| T-008 | M0 | .github/workflows/validate.yml (check → deploy Pages) | T-005 | S | Haiku | Standard action wiring, copy from docs | done |
| T-009 | M0 | Placeholder assets (transparent masks, JPEG photos, logo SVG, Inter OFL) | T-004 | S | Haiku | Mechanical asset generation | done |
| T-010 | M0 | CLAUDE.md + PLAYBOOK.md + handoffs/_TEMPLATE.md + .claude/agents/* | T-001..009 | M | Opus | Working conventions for future sessions | done |
| T-011 | M0 | docs/MAINTENANCE.md incl. "Set up a new year" + "Switch to recap mode" | T-003 | M | Sonnet | Config doc, tone + structure decisions | done |
| T-012 | M1 | src/config-loader.mjs — fetch active → year config → browser validation → banner | T-005 | M | Sonnet | Fetch + validation UX, small decisions | done |
| T-013 | M1 | src/state.mjs — pub/sub state, resolvePhase pure fn | T-012 | M | Sonnet | Core data flow design | done |
| T-014 | M1 | src/text-layout.mjs — auto-fit font size + wrap (pure) | — | M | Sonnet | Canvas text metrics edge cases | done |
| T-015 | M1 | src/render.mjs — renderScene photo → mask → texts → logo | T-013, T-014 | L | Sonnet | The core; perf-sensitive, spec is fixed | done |
| T-016 | M1 | src/fonts.mjs — FontFace preload + timeout + visible error | — | S | Haiku | Documented pattern, mechanical | done |
| T-017 | M1 | index.html + CSS shell + privacy note + step 1 UI (image picker) | T-012 | M | Sonnet | UI structure + a11y semantics | done |
| T-044 | M1 | src/ui/step-tagline.mjs — tagline radiogroup for the active phase, wired to state (SPEC R1 step 2; added in session 002, was missing) | T-013, T-017 | S | Sonnet | Small UI + a11y semantics | done |
| T-018 | M1 | Phase swap (?phase=, hint chip) | T-013 | S | Sonnet | URL param + small UI | done |
| T-019 | M1 | Export portrait JPEG < 5MB + download | T-015 | S | Sonnet | toBlob + download wiring | done |
| T-020 | M1 | Handoff: render core works for portrait | T-012..019 | S | Sonnet | Summarize session | done |
| T-045 | M1 | Fix M1 review findings (handoff 005): (a) HIGH: invalid-config banner never visible — unhide #app + remove #loading in the src/main.mjs error branch, with a regression test; (b) MED: cross-check "defaultFormat missing" (schema does not require it; app crashes at load in buildPreview, no banner; scripts/validate-config.mjs); (c) MED: MAINTENANCE.md "Masks" section — mask size = format size, transparent window = formats.<f>.photo, paper fill is fallback only; (d) MED: check-assets.mjs mask PNG dimension vs format size check; (e) LOW: export.test.mjs 60s exit (revoke timer); (f) LOW: schema.json:5 "npm run check" description (no package.json exists); (g) LOW: ARCHITECTURE.md:74 mentions an overlap cross-check that does not exist — fix the sentence (real check is a T-026 question); (h) MED: validate-config.mjs catch — name CSP/EvalError explicitly (blocks T-036 decision (a)) | T-020 | M | Sonnet | Scoped review fixes + regression tests for the error paths | done |
| T-021 | M2 | src/image-input.mjs — upload + createImageBitmap from-image + downscale 4000px | T-017 | M | Sonnet | EXIF/decode edge cases across browsers | done |
| T-022 | M2 | HEIC error path (detect decode failure → message) | T-021 | S | Haiku | Spec'd message, mechanical try/catch | done |
| T-023 | M2 | src/crop.mjs — pan/zoom math (pure) + tests | — | M | Sonnet | Geometry; needs correctness | done |
| T-024 | M2 | Pointer events wiring (pinch/drag) + slider + keyboard | T-023 | M | Sonnet | iOS pointer quirks | review |
| T-025 | M2 | Handoff: image input complete | T-021..024 | S | Sonnet | Summarize session | done |
| T-046 | M2 | Upload UI in src/ui/step-image.mjs: file input (accept=image/*) + drag-drop via loadUpload; upload becomes selected image + resets crop; decode errors in aria-live region; keyboard-usable, drag-over not color-only; privacy note (R5, R5b, R8); loadUpload HEIC rejection test | T-021, T-022, T-024 | M | Sonnet | UI + a11y + wiring upload into render | review |
| T-026 | M3 | Square + story formats in config verified in render | T-015 | M | Sonnet | Layout per format | todo |
| T-027 | M3 | Format switcher UI (radiogroup) + live re-render | T-017 | M | Sonnet | UI + state | todo |
| T-028 | M3 | resolvePhase auto mode: boundary tests (mocked dates) + re-evaluate on state change so auto mode swaps without reload (SPEC R3; logic already exists from T-013, tests + wiring remain) | T-013 | S | Haiku | Pure function, clear spec, test-writer agent fits | todo |
| T-029 | M3 | Optional features wiring (ownName, roleCompany, sessionTitle, customTagline, variants, caption) — each behind its toggle | T-015, T-027 | L | Sonnet | Six small features, UI decisions | todo |
| T-030 | M3 | Handoff: formats + phases + features | T-026..029 | S | Sonnet | Summarize session | todo |
| T-031 | M4 | src/share.mjs — pre-generate blob, canShare, share, download fallback | T-019 | M | Sonnet | Share API edge cases | todo |
| T-032 | M4 | src/in-app-browser.mjs — UA sniff → flags | — | S | Haiku | Mechanical UA list | todo |
| T-033 | M4 | Fallback panel: "Open in browser" + copy link | T-031, T-032 | S | Sonnet | UX copy + wiring | todo |
| T-034 | M4 | Handoff: sharing complete | T-031..033 | S | Sonnet | Summarize session | todo |
| T-035 | M5 | preview.html — grid of format × phase × image | T-015 | M | Sonnet | Reuses render; UI assembly | todo |
| T-036 | M5 | robots.txt, favicon, CSP meta | — | S | Haiku | Mechanical | todo |
| T-037 | M5 | First deploy to Pages + smoke check | T-008, T-035 | S | Sonnet | Deploy + verify | todo |
| T-038 | M6 | A11y audit vs SPEC R8 + fixes | T-017..035 | L | Sonnet | Audit fixes across UI | todo |
| T-039 | M6 | Privacy audit vs SPEC R9 (no external requests; CSP works) | T-036 | S | Haiku | Mechanical check | todo |
| T-040 | M6 | Device test round with Felix (matrix in SPEC) | T-037 | M | Opus | Triage findings, coordinate | todo |
| T-041 | M7 | Real assets integration (logo, fonts, masks, photos, colors) | — | S | Sonnet | Config edits + checks | todo |
| T-042 | M7 | Phase-switch rehearsal pre→live + live→post (per MAINTENANCE.md) | T-041 | M | Opus | Production event, needs judgment | todo |
| T-043 | M7 | Launch checklist (font license, URL communication, final QA) | T-042 | M | Opus | Launch judgment call | todo |
