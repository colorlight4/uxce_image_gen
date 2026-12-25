// Run: node src/main.test.mjs — invalid config must show the banner: #app unhidden, #loading removed.
// Regression: error branch once left #app hidden and #loading in place → page stuck on "Loading…".
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

class El {
  constructor(tag) { this.tag = tag; this.hidden = false; this.kids = []; this.removed = false; }
  setAttribute() {}
  append(...k) { this.kids.push(...k); }
  replaceChildren(...k) { this.kids = k; }
  remove() { this.removed = true; }
}
const app = new El('div'); app.hidden = true;
const loading = new El('p');
globalThis.document = { createElement: (t) => new El(t), getElementById: (id) => (id === 'app' ? app : id === 'loading' ? loading : null) };
globalThis.location = { search: '' };
const files = { 'config/active.json': { config: 'config/2027.json' }, 'config/2027.json': {}, 'config/schema.json': JSON.parse(readFileSync(new URL('../config/schema.json', import.meta.url))) };
globalThis.fetch = async (p) => ({ ok: true, json: async () => files[p] });

await import('./main.mjs');
assert.equal(app.hidden, false, '#app is still hidden on the error path');
assert.equal(loading.removed, true, '#loading was not removed on the error path');
assert.equal(app.kids.length, 1, 'banner was not rendered');
const heading = () => app.kids[0].kids[0].kids[0];
assert.equal(heading(), 'The config is not valid');
// T-109: no file name = a load failure (e.g. a deploy went live during the load); a visitor must not be told to fix the config
const { showConfigBanner } = await import('./ui/banner.mjs');
showConfigBanner(app, ['config/2027.json: could not be loaded (HTTP 404)']);
assert.equal(heading(), 'The page could not be loaded');
// T-114: the version is the last line of the banner, and left out when there is none
const lastLine = () => app.kids[0].kids.at(-1);
assert.equal(lastLine().tag, 'ul', 'no version: the error list stays last');
document.documentElement = { dataset: { version: '27.52' } };
showConfigBanner(app, ['x']);
assert.deepEqual(lastLine().kids, ['Version 27.52']);
console.log('main tests passed');
