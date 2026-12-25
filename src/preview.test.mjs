// Run: node src/preview.test.mjs — T-052(b): unchanged missing-asset list must not rebuild the alert
// cards; T-068: dashed grid lines + caption only when features.gridOverlay is on (portrait only).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, initialState } from './state.mjs';

const config = JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url)));
const dashes = []; // setLineDash calls
const ctx = new Proxy({}, { get: (t, k) => (k === 'setLineDash' ? (a) => dashes.push(a) : k === 'measureText' ? () => ({ width: 10 }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const els = [];
class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.style = { setProperty() {} }; this.rebuilds = 0; els.push(this); }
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
const captionOf = () => els.find((e) => e.attrs.class === 'preview-caption');

// Shipped config (features.gridOverlay false): no dashed lines, no caption, even on portrait.
{
  const state = createState(initialState(config, new Date('2020-01-01'), 'live'));
  state.set({ format: 'portrait' });
  const pv = buildPreview(config, state);
  const caption = captionOf();
  const errors = els.find((e) => e.tag === 'div');
  pv.refresh();
  await wait(30);
  assert.equal(errors.rebuilds, 1);
  assert.ok(errors.kids.length > 0, 'missing assets should show cards');
  assert.equal(caption.hidden, true, 'grid caption hidden when gridOverlay is off');
  assert.equal(dashes.length, 0, 'no dashed lines when gridOverlay is off');
  state.set({ taglineIndex: 1 }); // redraw, same missing list
  await wait(30);
  assert.equal(errors.rebuilds, 1, 'unchanged list must not rebuild the cards');
  assert.equal(caption.hidden, true);
  assert.equal(dashes.length, 0);
}

// gridOverlay on (fixture-style clone): caption + dashed lines on portrait, none on another format.
{
  els.length = 0;
  dashes.length = 0;
  const on = structuredClone(config);
  on.features.gridOverlay = true;
  const state = createState(initialState(on, new Date('2020-01-01'), 'live'));
  state.set({ format: 'portrait' });
  buildPreview(on, state).refresh();
  await wait(30);
  const caption = captionOf();
  assert.equal(caption.hidden, false, 'caption shows on portrait when gridOverlay is on');
  assert.ok(dashes.some((a) => a.length), 'portrait draws dashed lines');
  dashes.length = 0;
  state.set({ format: 'square' });
  await wait(30);
  assert.equal(caption.hidden, true);
  assert.equal(dashes.length, 0, 'no grid lines outside portrait');
}
console.log('preview tests passed');
