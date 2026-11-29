// Config validator: JSON Schema + semantic cross-checks.
// Same module runs in CI (node scripts/check-config.mjs) and in the browser (imported by the app).
// No npm install: ajv is vendored in scripts/vendor/.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));

function loadAjv() {
  // Vendored esbuild bundle of ajv 2020-12 + ajv-formats; runs in Node and the browser.
  return import('./vendor/ajv2020.bundle.mjs');
}

// Semantic cross-checks the JSON Schema cannot express. Field paths in JSON Pointer style.
export function crossChecks(c) {
  const errs = [];
  const imageIds = new Set((c.images || []).map((i) => i.id));
  for (const [p, pc] of Object.entries(c.phases || {})) {
    if (!imageIds.has(pc.defaultImage)) {
      errs.push(`phases.${p}.defaultImage: "${pc.defaultImage}" is not one of images[].id ([${[...imageIds].join(', ')}])`);
    }
  }
  if (c.defaultFormat) {
    const f = (c.formats || {})[c.defaultFormat];
    if (!f) errs.push(`defaultFormat: "${c.defaultFormat}" is not a format`);
    else if (!f.enabled) errs.push(`defaultFormat: "${c.defaultFormat}" is disabled (formats.${c.defaultFormat}.enabled is false)`);
  }
  const colorNames = Object.keys((c.brand || {}).colors || {});
  const fontFams = new Set(((c.brand || {}).fonts || []).map((f) => f.family));
  for (const [fName, f] of Object.entries(c.formats || {})) {
    for (const b of ['tagline', 'headline', 'name', 'role', 'sessionTitle']) {
      if (!f[b]) continue;
      const box = f[b];
      const ref = `formats.${fName}.${b}`;
      if (box.x + box.width > f.width || box.y + box.height > f.height) errs.push(`${ref}: box exceeds the ${f.width}x${f.height} canvas`);
      if (box.x < 16 || box.y < 16 || box.x + box.width > f.width - 16 || box.y + box.height > f.height - 16) errs.push(`${ref}: closer than 16px to a canvas edge`);
      if (!colorNames.includes(box.color)) errs.push(`${ref}.color: "${box.color}" is not one of brand.colors ([${colorNames.join(', ')}])`);
      if (box.family && !fontFams.has(box.family)) errs.push(`${ref}.family: "${box.family}" is not one of brand.fonts`);
      if (Array.isArray(box.fontSize)) {
        if (box.fontSize[0] < box.fontSize[1]) errs.push(`${ref}.fontSize: max must be >= min (got [${box.fontSize}])`);
        if (box.fontSize[1] < 16) errs.push(`${ref}.fontSize: min < 16px, text would be unreadable`);
      }
    }
    for (const b of ['logo', 'photo']) {
      if (!f[b]) continue;
      if (f[b].x + f[b].width > f.width || f[b].y + f[b].height > f.height) errs.push(`formats.${fName}.${b}: box exceeds the ${f.width}x${f.height} canvas`);
    }
    if (fName === 'story' && f.enabled) {
      for (const b of ['tagline', 'headline', 'logo', 'name', 'role', 'sessionTitle']) {
        if (!f[b]) continue;
        if (f[b].y < 250 || f[b].y + f[b].height > f.height - 250) errs.push(`formats.story.${b}: inside the 250px safe zone violation`);
      }
    }
  }
  if (c.features) {
    for (const fName of ['portrait', 'square', 'story', 'landscape']) {
      const f = (c.formats || {})[fName];
      if (!f || !f.enabled) continue;
      if (c.features.ownName && !f.name) errs.push(`features.ownName is on but formats.${fName}.name box is missing`);
      if (c.features.roleCompany && !f.role) errs.push(`features.roleCompany is on but formats.${fName}.role box is missing`);
      if (c.features.sessionTitle && !f.sessionTitle) errs.push(`features.sessionTitle is on but formats.${fName}.sessionTitle box is missing`);
    }
  }
  return errs;
}

export async function validateConfig(config, schema) {
  const m = await loadAjv();
  const Ajv2020 = m.Ajv2020 ?? m.default?.Ajv2020;
  const addFormats = m.addFormats ?? m.default?.addFormats;
  const ajv = new Ajv2020({ allErrors: true });
  addFormats(ajv);
  const schemaErrs = [];
  try {
    const validate = ajv.compile(schema);
    if (!validate(config)) {
      for (const e of validate.errors || []) schemaErrs.push(`${e.instancePath || '/'} ${e.message}`);
    }
  } catch (e) {
    schemaErrs.push(`schema itself is invalid: ${e.message}`);
  }
  const crossErrs = schemaErrs.length ? [] : crossChecks(config);
  return { ok: schemaErrs.length === 0 && crossErrs.length === 0, errors: [...schemaErrs, ...crossErrs] };
}

// ---- CLI: node scripts/check-config.mjs [config/active.json|config/<year>.json] ----
if (process?.argv?.[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2] || 'config/active.json';
  const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
  const root = join(here, '..');
  let target = arg;
  if (arg.endsWith('active.json')) target = read(join(root, arg)).config;
  const config = read(join(root, target));
  const schema = read(join(root, 'config/schema.json'));
  console.log(`Checking ${target} against config/schema.json`);
  const result = await validateConfig(config, schema);
  if (result.ok) {
    console.log('OK: config is valid');
    process.exit(0);
  }
  console.error(`\n${result.errors.length} problem(s) in ${target}:\n`);
  for (const e of result.errors) console.error(`  - ${e}`);
  process.exit(1);
}
