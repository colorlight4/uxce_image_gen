#!/usr/bin/env bash
# Builds the folder GitHub Pages publishes (used by the deploy workflow, runnable locally):
#   scripts/build-site.sh <build id> [output dir]      e.g.  scripts/build-site.sh test1 /tmp/_site
# Code (css/, src/, the config validator) goes to v/<id>/ so one deploy's files load as one set (T-085);
# config/, assets/ and build-id.json stay page-relative because the app fetches them by page path.
set -euo pipefail
ID="${1:?usage: build-site.sh <build id> [output dir]}"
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
echo "{\"id\":\"$ID\"}" > "$OUT/build-id.json"
grep -q "\"id\":\"$ID\"" "$OUT/build-id.json"
