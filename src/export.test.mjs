// Run: node src/export.test.mjs — drives the real download click handler with minimal DOM/canvas stubs.
// Regression: handler once passed the state store (not state.get()) into export → "reading 'taglines'" error.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, initialState } from './state.mjs';

const config = JSON.parse(readFileSync(new URL('../config/2027.json', import.meta.url)));
const noopCtx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const els = [];
class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.listeners = {}; this.kids = []; this.textContent = ''; els.push(this); }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...k) { this.kids.push(...k); }
  addEventListener(t, fn) { this.listeners[t] = fn; }
  replaceChildren(...k) { this.kids = k; }
  querySelectorAll() { return []; }
  click() { this.clicked = true; }
  getContext() { return noopCtx; }
  toBlob(cb, type) { cb({ type, size: 1000 }); }
}
globalThis.document = { createElement: (t) => new El(t), getElementById: () => null };
globalThis.Image = class { set src(v) { this._s = v; } decode() { return Promise.resolve(); } get naturalWidth() { return 100; } get naturalHeight() { return 100; } };
globalThis.fetch = async () => ({ ok: true, text: async () => '<svg viewBox="0 0 10 10"></svg>' });
URL.createObjectURL = () => 'blob:stub';
URL.revokeObjectURL = () => {};

const { buildDownloadStep } = await import('./ui/step-download.mjs');
const state = createState(initialState(config, new Date('2020-01-01'), 'live'));
let exports = 0;
const spy = async (...a) => { exports++; return (await import('./export.mjs')).exportBlob(...a); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nav = { share: async () => {}, canShare: () => true };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav, delay: 5 });
const [btn, secondary] = els.filter((e) => e.tag === 'button');
const msg = els.find((e) => e.tag === 'p');
assert.ok(btn.disabled && btn.textContent === 'Preparing image…', 'button must be disabled while preparing');
await wait(50);
assert.ok(!btn.disabled && btn.textContent === 'Share image' && !secondary.hidden, 'share mode when canShare is true');
const before = exports;
assert.ok(before >= 1);
await btn.listeners.click();
assert.equal(exports, before, 'tap path must not call exportBlob');
assert.equal(msg.textContent, '', 'cancelled/successful share shows no message');
// state change → stale at once, ready again after the debounce
state.set({ taglineIndex: 1 });
assert.ok(btn.disabled && btn.textContent === 'Preparing image…', 'stale blob must disable the button');
await wait(50);
assert.ok(!btn.disabled);
secondary.listeners.click();
assert.ok(els.find((e) => e.tag === 'a')?.clicked, 'download anchor was not clicked');
assert.match(msg.textContent, /^Done/);
// no announce() channel: only the status paragraph carries the result
assert.ok(!/error-card/.test(msg.className), `export failed: ${msg.textContent}`);

// canShare false → single "Download image" button
els.length = 0;
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: {}, delay: 5 });
const [only, sec2] = els.filter((e) => e.tag === 'button');
await wait(50);
assert.ok(only.textContent === 'Download image' && sec2.hidden);
console.log('export tests passed');
