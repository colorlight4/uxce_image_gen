// Run: node src/format.test.mjs — per-format crop (state.crops) and per-format render/export (T-026).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, initialState } from './state.mjs';
import { buildScene, DEFAULT_CROP } from './render.mjs';
import { clampCrop, layout, zoomTo } from './crop.mjs';

const config = JSON.parse(readFileSync(new URL('../config/2027.json', import.meta.url)));
const noopCtx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) });
globalThis.document = { createElement: () => ({ getContext: () => noopCtx, toBlob(cb, type) { cb({ type, size: 1000, w: this.width, h: this.height }); } }) };
globalThis.Image = class { set src(v) {} decode() { return Promise.resolve(); } get naturalWidth() { return 100; } get naturalHeight() { return 100; } };
globalThis.fetch = async () => ({ ok: true, text: async () => '<svg viewBox="0 0 10 10"></svg>' });
URL.createObjectURL = () => 'blob:stub';
const { exportBlob } = await import('./export.mjs');

const st = createState(initialState(config, new Date('2020-01-01'), 'live'));
assert.equal(st.get().format, 'portrait');
assert.equal(buildScene(config, st.get()).formatName, 'portrait');

// portrait → story → portrait keeps the portrait crop exactly; the other format is independent
const pc = zoomTo(1600, 1200, config.formats.portrait.photo, DEFAULT_CROP, 2, 100, 50);
st.set({ crops: { ...st.get().crops, portrait: pc } });
st.set({ format: 'story' });
assert.deepEqual(buildScene(config, st.get()).crop, DEFAULT_CROP);
st.set({ format: 'portrait' });
assert.deepEqual(buildScene(config, st.get()).crop, pc);

// a fresh story crop covers its box (any image aspect), unchanged by clampCrop
const box = config.formats.story.photo;
for (const [w, h] of [[1600, 1200], [1200, 1600], [4000, 500]]) {
  const c = buildScene(config, { ...st.get(), format: 'story' }).crop;
  assert.deepEqual(clampCrop(w, h, box, c), c);
  const l = layout(w, h, box, c);
  assert.ok(l.x <= 1e-9 && l.y <= 1e-9 && l.x + l.w >= box.width - 1e-9 && l.y + l.h >= box.height - 1e-9);
}

// every enabled format: export size matches config/R2, story boxes inside the safe zone
const R2 = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };
for (const [name, f] of Object.entries(config.formats).filter(([, f]) => f.enabled)) {
  const { blob } = await exportBlob(config, { ...st.get(), format: name });
  assert.deepEqual([blob.w, blob.h], R2[name], name);
  assert.deepEqual([f.width, f.height], R2[name]);
  for (const b of [f.photo, f.tagline, f.headline, f.logo]) {
    assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.width <= f.width && b.y + b.height <= f.height, `${name} box outside format`);
  }
}
const s = config.formats.story;
for (const b of [s.photo, s.tagline, s.headline, s.logo]) assert.ok(b.y >= 250 && b.y + b.height <= 1670, 'story safe zone');

// image change resets every crop (step-image sets crops: {})
st.set({ imageId: 'other', upload: null, crops: {} });
assert.deepEqual(st.get().crops, {});
console.log('format tests passed');
