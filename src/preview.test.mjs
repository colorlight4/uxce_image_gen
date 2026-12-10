// Run: node src/preview.test.mjs — T-052(b): unchanged missing-asset list must not rebuild the alert cards; T-054: dashed grid lines on portrait only.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, initialState } from './state.mjs';

const config = JSON.parse(readFileSync(new URL('../config/2027.json', import.meta.url)));
const dashes = []; // setLineDash calls
const ctx = new Proxy({}, { get: (t, k) => (k === 'setLineDash' ? (a) => dashes.push(a) : k === 'measureText' ? () => ({ width: 10 }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const els = [];
class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.style = {}; this.rebuilds = 0; els.push(this); }
  setAttribute(k, v) { this.attrs[k] = v; }
  append(...k) { this.kids.push(...k); }
  replaceChildren(...k) { this.kids = k; this.rebuilds++; }
  getContext() { return ctx; }
}
globalThis.document = { createElement: (t) => new El(t) };
globalThis.window = { devicePixelRatio: 1 };
globalThis.requestAnimationFrame = (fn) => setTimeout(fn, 0);
globalThis.ResizeObserver = class { observe() {} };
globalThis.Image = class { set src(v) {} decode() { return Promise.reject(new Error('gone')); } }; // every asset is missing
globalThis.fetch = async () => ({ ok: false, status: 404 });

const { buildPreview } = await import('./ui/preview.mjs');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const state = createState(initialState(config, new Date('2020-01-01'), 'live'));
state.set({ format: 'portrait' });
const pv = buildPreview(config, state);
const errors = els.find((e) => e.tag === 'div');
const caption = els.find((e) => e.attrs.class === 'preview-caption');
pv.refresh();
await wait(30);
assert.equal(errors.rebuilds, 1);
assert.ok(errors.kids.length > 0, 'missing assets should show cards');
assert.equal(caption.hidden, false);
assert.ok(dashes.some((a) => a.length), 'portrait draws dashed lines');
state.set({ taglineIndex: 1 }); // redraw, same missing list
await wait(30);
assert.equal(errors.rebuilds, 1, 'unchanged list must not rebuild the cards');

dashes.length = 0;
state.set({ format: 'square' });
await wait(30);
assert.equal(caption.hidden, true);
assert.equal(dashes.length, 0, 'no grid lines outside portrait');
console.log('preview tests passed');
