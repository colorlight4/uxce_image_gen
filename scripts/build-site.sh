#!/usr/bin/env bash
# Builds the folder GitHub Pages publishes (used by the deploy workflow, runnable locally):
#   scripts/build-site.sh <build id> [output dir] [commit number] [page address]
#   e.g.  scripts/build-site.sh test1 /tmp/_site 52 https://example.org/tool
# With a commit number ("52", or "52-dev" for the preview) build-id.json also gets the readable version "27.52" (T-114).
# With a page address index.html also gets og:url and og:image (T-127): link previews need full addresses, and the
# deploy knows the real one. The picture is assets/<year>/share.jpg (1200x630); without that file there is no og:image.
# Code (css/, src/, the config validator) goes to v/<id>/ so one deploy's files load as one set (T-085);
# config/, assets/ and build-id.json stay page-relative because the app fetches them by page path.
set -euo pipefail
ID="${1:?usage: build-site.sh <build id> [output dir] [commit number] [page address]}"
OUT="${2:-_site}"
[ -n "$OUT" ] && [ "$OUT" != "/" ] && [ "$OUT" != "." ] || { echo "bad output dir"; exit 1; }
rm -rf "$OUT"
mkdir -p "$OUT/v/$ID/scripts/vendor"
cp index.html robots.txt favicon.svg boot.mjs boot.css "$OUT/"
[ -f preview.html ] && cp preview.html "$OUT/" || true
cp -r assets config "$OUT/"
cp -r css "$OUT/v/$ID/css"
cp -r src "$OUT/v/$ID/src"
find "$OUT/v/$ID/src" -name '*.test.mjs' -delete
cp scripts/validate-config.mjs "$OUT/v/$ID/scripts/"
cp scripts/vendor/config-validator.mjs "$OUT/v/$ID/scripts/vendor/"
# one build id for config + schema + validator + code (cache consistency, T-078/T-085)
VERSION=""
if [ -n "${3:-}" ]; then
  # event.year only when a config has no startDate (the schema allows that)
  YY="$(node -p "const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8')); const { startDate, year } = read(read('config/active.json').config).event; String(startDate ?? year).slice(2, 4)")"
  VERSION=",\"version\":\"$YY.$3\""
fi
echo "{\"id\":\"$ID\"$VERSION}" > "$OUT/build-id.json"
grep -q "\"id\":\"$ID\"" "$OUT/build-id.json"
if [ -n "${4:-}" ]; then
  node - "$OUT" "$4" "$ID" <<'EOF'
const fs = require('fs');
const [out, address, id] = process.argv.slice(2);
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const base = new URL(address.replace(/\/*$/, '/')).href;
const { startDate, year } = read(read('config/active.json').config).event;
const picture = `assets/${String(startDate ?? year).slice(0, 4)}/share.jpg`;
const tags = [`<meta property="og:url" content="${base}">`];
if (fs.existsSync(picture)) {
  tags.push(
    `<meta property="og:image" content="${base}${picture}?v=${encodeURIComponent(id)}">`,
    '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">',
    '<meta property="og:image:alt" content="Make your share image for UXcamp Europe">',
  );
} else console.log(`No ${picture}: link previews have no picture`);
const html = fs.readFileSync(`${out}/index.html`, 'utf8');
fs.writeFileSync(`${out}/index.html`, html.replace('</head>', () => `  ${tags.join('\n  ')}\n</head>`));
EOF
  grep -q 'property="og:url"' "$OUT/index.html"
fi
