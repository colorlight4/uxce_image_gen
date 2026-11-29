# Handoff 002 — config loader, state, fonts, HTML shell

- **Task IDs:** T-012, T-013, T-016, T-017, plus new T-044 (tagline picker), milestone M1 (session 1 of 3)
- **Goal:** Browser-validated config, state + phase resolution, font loader, index.html shell with image picker and tagline radios. No rendering.
- **Model that did the work:** Sonnet (T-016 delegated to the scaffolder/Haiku agent, reviewed by Sonnet)
- **Context files read:** CLAUDE.md, handoffs/001, PLAN.md M1, SPEC R1/R3/R4/R5b/R7/R7b/R8/R9, ARCHITECTURE.md

## Result

- **Changed files:** scripts/validate-config.mjs (new, browser-safe: crossChecks + validateConfig, moved verbatim);
  scripts/check-config.mjs (now CLI only, re-exports both functions, same output and exit codes);
  src/{config-loader,state,fonts,a11y,main}.mjs, src/ui/{dom,banner,step-image,step-tagline}.mjs,
  index.html, css/style.css, TASKS.md.
- **Checks run + output:**
  - `node scripts/check-config.mjs` → OK; `node scripts/check-assets.mjs` → OK (10 files).
  - Broken config (defaultImage typo, on a /tmp copy; repo config never touched) → loadConfig returns
    `phases.live.defaultImage: "audiance" is not one of images[].id (...)`. This was run in Node with a fetch shim, NOT in a browser.
  - resolvePhase asserts (ad hoc in /tmp, not committed): pre/live/post boundaries, ?phase= override, bogus param ignored.
  - `python3 -m http.server`: index.html, modules, bundle, CSS, config all return 200.
- **Acceptance criteria met:** code complete, but **not verified in a real browser** (none available this session);
  banner rendering, keyboard behaviour and the visible privacy note are untested by eye. Statuses are `review`, not `done`.

## Decisions

- Image picker and tagline picker are native radio inputs in a fieldset with role="radiogroup" (arrow keys free).
- fonts.mjs is written but not yet wired into main.mjs (needs render, T-015).
- `?phase=` is honoured in state, but the hint chip is T-018. Auto mode is evaluated once at load (no timer; "swap without reload" is M3/T-028).
- Brand colors are exposed as CSS vars `--c-<name>`; UI chrome does not use them yet.

## Do-not-touch (next session)

- config/schema.json (untouched), scripts/vendor/ajv2020.bundle.mjs.

## Open questions / risks

- **CSP vs ajv (M5, T-036):** verified, the vendored bundle calls `new Function(...)` (ajv code generation in compile). A CSP without
  `'unsafe-eval'` will block browser validation. Not solved. Options: allow `unsafe-eval` for index.html, validate only in CI and skip
  in the browser, or precompile the schema with ajv standalone. Needs a decision.
- Schema not modified, no schema flags.
- T-016 never ran in a browser (FontFace unavailable in Node).

## Suggested next step

- T-014 + T-015 (text-layout, render), then wire loadFonts. First: Felix does the browser checklist for this session.
