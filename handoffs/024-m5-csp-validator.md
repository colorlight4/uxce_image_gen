# Handoff 024 — M5 CSP + precompiled validator

- **Task:** T-036 (M5 session 2 of 4). Model: Sonnet; tests by test-writer, favicon by scaffolder.
- **Changed:** scripts/build-validator.mjs (new), scripts/vendor/config-validator.mjs (generated; ajv2020.bundle.mjs removed), scripts/validate-config.mjs, scripts/check-config.mjs (hash check), src/validator.test.mjs, index.html (CSP + icon), robots.txt, favicon.svg, validate.yml (_site artifact), THIRD_PARTY_NOTICES.md, ARCHITECTURE.md (path refs).
- **Checks:** check-config OK; whitespace edit to schema.json → "schema.json changed: run node scripts/build-validator.mjs" (reverted); check-assets OK; all src/*.test.mjs exit 0; no `new Function`/eval in the validator; headless Chrome on a local _site/ copy: zero CSP messages, broken config shows "/phases must be object" banner.
- **Not done:** full pick→tagline→export→download flow was not driven in a browser (see checklist).

## Decisions
- Validator is ~220 KB unminified (schema is embedded per-ref). Left as is; minify later if load time matters.
- `validateConfig(config, schema)` keeps its signature; schema arg unused. loadConfig still fetches schema.json (harmless; could drop).
- EvalError/CSP branch removed: nothing can reach it now.
- No CSP directive loosened. No schema.json change.
- Build needs ajv/ajv-formats/esbuild in a temp dir (commands in script header + notices); CI only checks the hash.
- Deploy artifact built inline in validate.yml (cp steps); preview.html copied only if present. YAML not yet run on CI.

## Browser checklist (Chrome, Safari, Firefox on served _site/)
Console filtered for "Content Security"/"Refused": none; full flow incl. download; broken config → R4 banner with real error; favicon in tab.
