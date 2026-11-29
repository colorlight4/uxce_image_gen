// CLI: node scripts/check-config.mjs [config/active.json|config/<year>.json]
// The validation logic lives in validate-config.mjs (browser-safe, shared with the app).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { validateConfig } from './validate-config.mjs';

export { crossChecks, validateConfig } from './validate-config.mjs';

const here = dirname(fileURLToPath(import.meta.url));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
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
