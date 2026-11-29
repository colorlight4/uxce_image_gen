// Checks that every file the config references actually exists (JSON Schema cannot).
// Also flags orphans: files under assets/<year>/ the config does not reference.

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative, sep } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const active = read(join(root, 'config/active.json'));
const cfg = read(join(root, active.config));
const year = cfg.event.year;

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

// Orphan check: anything in assets/<year>/ that the config never references.
const known = new Set();
(function walkDir(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walkDir(p);
    else known.add(relative(root, p).split(sep).join('/'));
  }
})(join(root, `assets/${year}`));

const orphans = [...known].filter((p) => !referenced.has(p));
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
