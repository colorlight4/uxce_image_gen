// Run: node src/validator.test.mjs — schema errors for a mutated 2027 config (validateConfig), and the precompiled-validator hash guard (checkValidatorHash).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { validateConfig } from '../scripts/validate-config.mjs';
import { checkValidatorHash } from '../scripts/check-config.mjs';

// Schema errors for a broken config, in ajv's reporting order.
const base = JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url)));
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

// Common slips are named in plain words, with the wrong value (T-107).
const errorsFor = async (change) => { const x = structuredClone(base); change(x); return (await validateConfig(x)).errors; };
const dates = (startDate, endDate) => (x) => { delete x.event.startDate; delete x.event.endDate; Object.assign(x.event, startDate && { startDate }, endDate && { endDate }); };

// features.stickyPreview: boolean or missing; the string "true" is rejected.
for (const v of [true, false, undefined]) assert.deepEqual(await errorsFor((x) => { x.features.stickyPreview = v; }), []);
assert.equal((await errorsFor((x) => { x.features.stickyPreview = 'true'; })).length, 1);
assert.deepEqual(await errorsFor(dates('15.05.2027', '2027-05-16')), ['/event/startDate "15.05.2027" is not a valid date, write it like "2027-05-15" (year-month-day)']);
assert.match((await errorsFor(dates('2027-05-15')))[0], /^event\.endDate: is missing/);
assert.match((await errorsFor(dates(null, '2027-05-16')))[0], /^event\.startDate: is missing/);
assert.equal((await errorsFor(dates('2027-05-15'))).length, 1, 'one missing date is one problem, not three');
assert.deepEqual(await errorsFor((x) => { x.brand.colors.accent = 'A7AB4F'; }), ['/brand/colors/accent "A7AB4F" is not a colour code like "#A7AB4F" (# and six digits or letters a to f)']);
assert.deepEqual(await errorsFor((x) => { x.event.enddate = '2027-05-16'; }), ['/event "enddate" is not a known field here (a typo?)']);
assert.deepEqual(await errorsFor((x) => { x.phase.mode = 'recap'; }), ['/phase/mode "recap" is not allowed, use one of: auto, pre, live, post']);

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
