// Run: node src/validator.test.mjs — schema errors for a mutated 2027 config (validateConfig), and the precompiled-validator hash guard (checkValidatorHash).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validateConfig } from '../scripts/validate-config.mjs';
import { checkValidatorHash } from '../scripts/check-config.mjs';

// Schema errors for a broken config, in ajv's reporting order.
const base = JSON.parse(readFileSync(new URL('../config/2027.json', import.meta.url)));
const c = structuredClone(base);
c.brand = {};
delete c.formats;
c.phases = 5;
const { ok, errors } = await validateConfig(c);
assert.equal(ok, false);
assert.deepEqual(errors, [
  "/ must have required property 'formats'",
  '/phases must be object',
  "/brand must have required property 'logo'",
  "/brand must have required property 'colors'",
  "/brand must have required property 'fonts'",
  "/brand must have required property 'variants'",
]);

// Validator hash guard: matches only when the first line carries the sha256 of the exact schema text.
const schemaText = readFileSync(new URL('../config/schema.json', import.meta.url), 'utf8');
const sha = (s) => createHash('sha256').update(s).digest('hex');
const validatorText = `// schema-sha256: ${sha(schemaText)}\nexport const validate = () => true;\n`;
assert.equal(checkValidatorHash(schemaText, validatorText), null);
assert.equal(
  checkValidatorHash(schemaText + ' ', validatorText),
  'schema.json changed: run node scripts/build-validator.mjs',
);
// Hash on a later line does not count; only the first line is checked.
assert.equal(
  checkValidatorHash(schemaText, `export const x = 1;\n// schema-sha256: ${sha(schemaText)}\n`),
  'schema.json changed: run node scripts/build-validator.mjs',
);

console.log('validator tests passed');
