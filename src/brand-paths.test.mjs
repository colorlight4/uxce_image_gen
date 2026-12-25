// Run: node src/brand-paths.test.mjs — schema filePath pattern (assets/<year>/ or assets/shared/ only) and brand.logoColor / brand.logo validation (validateConfig).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateConfig } from '../scripts/validate-config.mjs';

// filePath pattern: only assets/<4-digit year>/... or assets/shared/... with a non-empty file part.
const schema = JSON.parse(readFileSync(new URL('../config/schema.json', import.meta.url), 'utf8'));
const filePath = new RegExp(schema.$defs.filePath.pattern);
for (const p of ['assets/2027/logo.png', 'assets/2028/photos/a.jpg', 'assets/shared/fonts/poppins-latin-500-normal.woff2']) {
  assert.ok(filePath.test(p), `should accept ${p}`);
}
for (const p of [
  'assets/shared',
  'assets/shared/',
  'assets/abcd/x.png',
  'assets/20277/x.png',
  'assets/2027',
  'config/2027.json',
  '/assets/2027/x.png',
  'https://example.com/assets/2027/x.png',
  'assets/shared/fonts/a b.woff2',
  'assets/Shared/x.png',
]) {
  assert.ok(!filePath.test(p), `should reject ${p}`);
}

// brand.logoColor: unset or a brand.colors token passes; an unknown token is a cross-check error.
const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const base = read(read('config/active.json').config); // the live config: assert no specific values of it

const unchanged = await validateConfig(structuredClone(base));
assert.ok(!unchanged.errors.some((e) => e.includes('logoColor')));

const ink = structuredClone(base);
ink.brand.logoColor = Object.keys(base.brand.colors)[0];
assert.ok(!(await validateConfig(ink)).errors.some((e) => e.includes('logoColor')));

const nope = structuredClone(base);
nope.brand.logoColor = 'nope';
const nopeRes = await validateConfig(nope);
assert.equal(nopeRes.ok, false);
assert.ok(nopeRes.errors.some((e) => e.includes('brand.logoColor')));

// Full validator (schema first): wrong types and non-pattern logo paths are schema errors.
const num = structuredClone(base);
num.brand.logoColor = 5;
const numRes = await validateConfig(num);
assert.equal(numRes.ok, false);
assert.ok(numRes.errors.some((e) => e.startsWith('/brand/logoColor')), numRes.errors.join('\n'));

const otherLogo = structuredClone(base);
otherLogo.brand.logo = 'assets/other/logo.png';
const logoRes = await validateConfig(otherLogo);
assert.equal(logoRes.ok, false);
assert.ok(logoRes.errors.some((e) => e.startsWith('/brand/logo')), logoRes.errors.join('\n'));

console.log('brand-paths.test.mjs: all assertions passed');
