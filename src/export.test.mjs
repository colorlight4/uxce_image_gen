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
buildDownloadStep(config, state, Promise.resolve({ ok: true }));
const btn = els.find((e) => e.tag === 'button');
const msg = els.find((e) => e.tag === 'p');
await btn.listeners.click();
assert.ok(!/error-card/.test(msg.className), `export failed: ${msg.textContent}`);
assert.ok(els.find((e) => e.tag === 'a')?.clicked, 'download anchor was not clicked');
assert.match(msg.textContent, /^Done/);
console.log('export tests passed');
