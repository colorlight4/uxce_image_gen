// CLI: node scripts/check-config.mjs [config/active.json|config/<year>.json]
// The validation logic lives in validate-config.mjs (browser-safe, shared with the app).

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { validateConfig } from './validate-config.mjs';

export { crossChecks, validateConfig } from './validate-config.mjs';

// Fails when the precompiled validator was built from a different schema.json.
export function checkValidatorHash(schemaText, validatorText) {
  const want = createHash('sha256').update(schemaText).digest('hex');
  const got = /^\/\/ schema-sha256: (\w+)/.exec(validatorText)?.[1];
  return got === want ? null : 'schema.json changed: run node scripts/build-validator.mjs';
}

const here = dirname(fileURLToPath(import.meta.url));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2] || 'config/active.json';
  const read = (p) => {
    try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) {
      const why = e.code === 'ENOENT' ? 'this file does not exist (check the name in config/active.json)' : `is not valid JSON, often a missing or extra comma just before this place: ${e.message}`;
      console.error(`${relative(root, p)}: ${why}`);
      process.exit(1);
    }
  };
  const root = join(here, '..');
  let target = arg;
  if (arg.endsWith('active.json')) target = read(join(root, arg)).config;
  const config = read(join(root, target));
  const schema = read(join(root, 'config/schema.json'));
  const stale = checkValidatorHash(readFileSync(join(root, 'config/schema.json'), 'utf8'), readFileSync(join(here, 'vendor/config-validator.mjs'), 'utf8'));
  if (stale) { console.error(stale); process.exit(1); }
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
