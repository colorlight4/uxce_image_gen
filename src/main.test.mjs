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
console.log('main tests passed');
