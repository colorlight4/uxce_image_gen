# Third-party notices

## Inter (placeholder font)

`assets/2027/fonts/inter-bold.woff2` is the Inter typeface by Rasmus Andersson, licensed under the
SIL Open Font License 1.1. Placeholder until the 2027 brand font is confirmed (see SPEC.md R7b).
Fetched from fonts.gstatic.com (Google Fonts distribution of the OFL original).

## ajv + ajv-formats (config validation)

`scripts/vendor/ajv2020.bundle.mjs` is an esbuild bundle of:
- ajv 8.x (MIT) — https://github.com/ajv-validator/ajv
- ajv-formats 3.x (MIT) — https://github.com/ajv-validator/ajv-formats

Bundled so the site and CI need no npm install (no-build rule). Regenerate only with an explicit
task; never hand-edit.
