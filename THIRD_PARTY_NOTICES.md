# Third-party notices

## Inter (placeholder font)

`assets/2027/fonts/inter-bold.woff2` is the Inter typeface by Rasmus Andersson, licensed under the
SIL Open Font License 1.1. Placeholder until the 2027 brand font is confirmed (see SPEC.md R7b).
It is `web/Inter-Bold.woff2` from the official rsms/inter release v4.1
(https://github.com/rsms/inter/releases/tag/v4.1, `Inter-4.1.zip`, sha256
9883fdd4a49d4fb66bd8177ba6625ef9a64aa45899767dde3d36aa425756b11e), full character set (2852 glyphs, Latin incl.
umlauts/ß/typographic punctuation). It replaces an earlier Google Fonts subset that was mostly Cyrillic.

## ajv + ajv-formats (config validation)

`scripts/vendor/ajv2020.bundle.mjs` is an esbuild bundle of:
- ajv 8.x (MIT) — https://github.com/ajv-validator/ajv
- ajv-formats 3.x (MIT) — https://github.com/ajv-validator/ajv-formats

Bundled so the site and CI need no npm install (no-build rule). Regenerate only with an explicit
task; never hand-edit.
