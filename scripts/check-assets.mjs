// Checks that every file the config references actually exists (JSON Schema cannot).
// Referenced files under assets/shared/ must exist too. Orphan check: assets/<year>/ only (shared files serve every year).

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, sep } from 'node:path';
import { expandConfig } from '../src/year.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const active = read(join(root, 'config/active.json'));
const cfg = read(join(root, active.config));
const year = expandConfig(cfg).event.year;

// Collect every string under assets/ the config mentions.
const referenced = new Set();
(function walk(node) {
  if (typeof node === 'string' && node.startsWith('assets/')) referenced.add(node);
  else if (Array.isArray(node)) node.forEach(walk);
  else if (node && typeof node === 'object') Object.values(node).forEach(walk);
})(cfg);

const errs = [];
for (const p of referenced) {
  if (!existsSync(join(root, p))) errs.push(`missing: ${p} (referenced by config)`);
}

// Mask PNGs must be exactly the format size (the renderer stretches them full-canvas).
for (const [name, f] of Object.entries(cfg.formats)) {
  if (!f.mask || !existsSync(join(root, f.mask))) continue;
  const buf = readFileSync(join(root, f.mask));
  if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) { errs.push(`formats.${name}.mask: ${f.mask} is not a PNG`); continue; }
  const [w, h] = [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (w !== f.width || h !== f.height) errs.push(`formats.${name}.mask: ${f.mask} is ${w}x${h}, format is ${f.width}x${f.height}`);
}

// Orphan check: anything in assets/<year>/ that the config never references.
const known = new Set();
(function walkDir(dir) {
  if (!existsSync(dir)) return; // a new year may still use the old year's files
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkDir(p);
    else known.add(relative(root, p).split(sep).join('/'));
  }
})(join(root, `assets/${year}`));

const orphans = [...known].filter((p) => !referenced.has(p) && p !== `assets/${year}/share.jpg`); // share.jpg: used by build-site.sh (T-127)
if (orphans.length) {
  console.log(`Unreferenced files in assets/${year}/ (unused, or a config typo):`);
  for (const p of orphans) console.log(`  - ${p}`);
}

if (errs.length) {
  console.error(`\n${errs.length} asset problem(s):`);
  for (const e of errs) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`OK: all ${referenced.size} referenced asset files exist`);
