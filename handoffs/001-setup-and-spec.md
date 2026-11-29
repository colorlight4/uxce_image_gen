# Handoff 001 — setup and spec (M0)

- **Task IDs:** T-001 … T-011 (all M0 tasks)
- **Goal:** Project infrastructure: spec, architecture, schema, config, validators, CI, agents,
  docs, placeholder assets. No application code.
- **Model that did the work:** Opus
- **Context files read:** Felix's project brief (2026 apps fetched and bundle-inspected), repo
  state (empty, one initial commit).

## Result

- **Changed files:** everything except .gitattributes (see git status). Full set:
  SPEC.md, ARCHITECTURE.md, PLAN.md, TASKS.md, CLAUDE.md, README.md, PLAYBOOK.md,
  THIRD_PARTY_NOTICES.md, docs/MAINTENANCE.md, config/{schema,2027,active}.json,
  scripts/{check-config,check-assets}.mjs, scripts/vendor/ajv2020.bundle.mjs,
  .github/workflows/validate.yml, .claude/agents/*.md (7), handoffs/_TEMPLATE.md,
  assets/2027/{fonts,photos,masks,logo.svg}.
- **Checks run + output:**
  - `node scripts/check-config.mjs` → "OK: config is valid"
  - `node scripts/check-assets.mjs` → "OK: all 10 referenced asset files exist"
  - Negative test: broken config yields field-path errors (verified: phases.live.defaultImage,
    tagline.color paths, date-time format).
- **Acceptance criteria met:** all M0 items in PLAN.md (checked).

## Decisions recorded (details in ARCHITECTURE.md)

- JSON over YAML (Felix 7a); ajv vendored as one esbuild ESM bundle for CI + browser.
- No package.json anywhere; CI runs plain node with the committed bundle.
- Masks/photos/logo/fonts are placeholders: transparent 1×1 PNGs (masks scale at draw time),
  solid-color system JPEGs, generated logo SVG, Inter Bold (OFL) as the font placeholder.
- Overlap cross-check intentionally skipped for landscape/avatar (full-bleed photo + mask scrim is
  a legal design there); box-edge/16px-padding, story safe-zone, feature-box checks active.
- Placeholder layouts for portrait/square/story fixed to pass cross-checks; expect Felix's real
  Figma masks to redefine boxes anyway (photo window must then match the mask exactly).

## Do-not-touch (next session)

- config/schema.json — schema changes are architecture decisions; flag in a handoff instead.
- scripts/vendor/ajv2020.bundle.mjs — regenerate only with an explicit task.

## Open questions / risks

- The site (index.html, src/) does not exist yet — M1 starts it. No deploy content yet; the Pages
  deploy job in validate.yml will 404 until index.html exists (expected, harmless).
- Workflow YAML not fully linted (no pyyaml locally); it's standard actions wiring, review the
  first CI run on push.
- Write-tool path quirk this session: two writes landed in a stray /Users/felix/work/git/... tree
  (files were recovered/deleted by hand). If that recurs, verify file paths after big writes.
- iOS canvas memory: real photos are 12–48MP; the 4000px-edge downscale in M2 is the guard.

## Suggested next step

- M1: T-012 → T-020 (config-loader, state, text-layout, render, fonts, index.html shell, phase
  swap, portrait export, handoff). Sonnet session per PLAYBOOK.md.
