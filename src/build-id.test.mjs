// Run: node src/build-id.test.mjs — versioned() helper and the loader's id / retry behaviour (fake fetch + import).
import assert from 'node:assert/strict';
import { versioned } from './build-id.mjs';
import { loadConfig } from './config-loader.mjs';

assert.equal(versioned('config/2027.json'), 'config/2027.json');
assert.equal(versioned('config/2027.json', ''), 'config/2027.json');
assert.equal(versioned('config/2027.json', 'abc123'), 'config/2027.json?v=abc123');
assert.equal(versioned('a', 'x y'), 'a?v=x%20y');

const files = { 'config/active.json': { config: 'config/2027.json' }, 'config/2027.json': { event: { hashtag: '#a', hashtags: ['#a'] }, phase: {} }, 'config/schema.json': {} };
function env(id, validatorResults) {
  const calls = [], imports = [];
  const fetchFn = async (url, opts) => {
    calls.push([url, opts.cache]);
    const path = url.split('?')[0];
    if (path === 'build-id.json') return id === null ? { ok: false, status: 404 } : { ok: true, json: async () => ({ id }) };
    return { ok: true, json: async () => files[path] };
  };
  const results = [...validatorResults];
  const importFn = async (spec) => { imports.push(spec); return { validateConfig: async () => results.shift() }; };
  return { calls, imports, deps: { fetchFn, importFn } };
}
const ok = { ok: true, errors: [] }, bad = { ok: false, errors: ['/x nope'] };

// id comes from build-id.json (no-cache) and is on every other request + the module import
let e = env('abc', [ok]);
assert.equal((await loadConfig(e.deps)).ok, true);
assert.deepEqual(e.calls[0], ['build-id.json', 'no-cache']);
assert.deepEqual(e.calls.slice(1).map((c) => c[0]), ['config/active.json?v=abc', 'config/2027.json?v=abc', 'config/schema.json?v=abc']);
assert.deepEqual(e.imports, ['../scripts/validate-config.mjs?v=abc']);

// empty id or missing file: nothing appended, and no retry on failure
for (const id of ['', null]) {
  e = env(id, [bad, ok]);
  const r = await loadConfig(e.deps);
  assert.equal(r.ok, false);
  assert.ok(e.calls.every(([u]) => !u.includes('?v=')));
  assert.deepEqual(e.imports, ['../scripts/validate-config.mjs']);
}

// first run fails, retry with fresh copies passes → no banner
e = env('abc', [bad, ok]);
assert.equal((await loadConfig(e.deps)).ok, true);
assert.deepEqual(e.imports, ['../scripts/validate-config.mjs?v=abc', '../scripts/validate-config.mjs?v=abc-retry']);
assert.ok(e.calls.some(([u, c]) => u === 'config/schema.json?v=abc-retry' && c === 'reload'));

// both fail → banner with the errors
e = env('abc', [bad, bad]);
assert.deepEqual(await loadConfig(e.deps), { ok: false, errors: ['/x nope'], file: 'config/2027.json' });

console.log('build-id.test.mjs: all assertions passed');
