import { expandConfig } from './year.mjs';
// Run: node src/format.test.mjs — per-format crop (state.crops) and per-format render/export (T-026).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, initialState } from './state.mjs';
import { buildScene, DEFAULT_CROP } from './render.mjs';
import { clampCrop, layout, zoomTo } from './crop.mjs';

const config = expandConfig(JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url))));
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

// every R2 format (all three stay fully configured even while square/story are disabled): export size matches config/R2
const R2 = { portrait: [1080, 1350], square: [1080, 1080], story: [1080, 1920] };
for (const [name, f] of Object.entries(config.formats).filter(([n]) => n in R2)) {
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

// T-027/T-069: labels say the use first ("Post"), ratio as secondary text; disabled formats are not offered
const { formatLabel } = await import('./ui/format-picker.mjs');
assert.deepEqual(['portrait', 'square', 'story'].map((id) => formatLabel(id, config.formats[id])), ['Post 4:5', 'Square 1:1', 'Story 9:16']);
const sw = createState(initialState(config, new Date('2020-01-01'), null));
for (const name of ['story', 'square', 'portrait']) {
  sw.set({ format: name });
  const { blob } = await exportBlob(config, sw.get());
  assert.deepEqual([blob.w, blob.h], [config.formats[name].width, config.formats[name].height]);
}

// T-028: mocked clock crossing liveStart swaps phase, taglines, default image in state (headline optional, T-075)
const { phasePatch } = await import('./state.mjs');
const pre = createState(initialState(config, new Date(Date.parse(config.phase.auto.liveStart) - 1), null));
assert.equal(phasePatch(config, pre.get(), new Date(Date.parse(config.phase.auto.liveStart) - 1)), null);
pre.set(phasePatch(config, pre.get(), new Date(config.phase.auto.liveStart)));
const sc = buildScene(config, pre.get());
assert.equal(pre.get().phase, 'live');
assert.equal(sc.texts.headline, undefined, 'shipped config has no headline (tagline → logo)');
assert.equal(sc.texts.tagline, config.phases.live.taglines[1]); // starts at the middle line (T-119)
assert.equal(pre.get().imageId, config.phases.live.defaultImage);
// a headline re-added to a phase in the year config comes back with no code change
const withHead = structuredClone(config);
withHead.phases.live.headline = 'See you at UXcamp Europe 2027';
assert.equal(buildScene(withHead, pre.get()).texts.headline, 'See you at UXcamp Europe 2027');
// Text features: buildScene adds name/role/sessionTitle only when the feature is on and the text is non-empty.
const fx = JSON.parse(readFileSync(new URL('../config/fixtures/all-features.json', import.meta.url)));
const fxTexts = { name: '  Ada Lovelace ', role: 'Designer, Acme', sessionTitle: 'Calm UX', customTagline: 'Hi' };
const fxState = (over = {}) => ({ ...initialState(fx, new Date('2020-01-01'), 'live'), texts: fxTexts, ...over });
const keysOf = (sc) => Object.keys(sc.texts).sort();
const EXTRA = ['name', 'role', 'sessionTitle'];

for (const format of ['portrait', 'square', 'story']) {
  for (const k of EXTRA) assert.ok(fx.formats[format][k], `${format} has ${k} box`);
  const scn = buildScene(fx, fxState({ format }));
  assert.equal(scn.formatName, format);
  assert.deepEqual(keysOf(scn), ['headline', 'name', 'role', 'sessionTitle', 'tagline']);
  assert.equal(scn.texts.name, 'Ada Lovelace'); // trimmed
  assert.equal(scn.texts.role, 'Designer, Acme');
  assert.equal(scn.texts.sessionTitle, 'Calm UX');
}

// feature off: text dropped even when set; only the switched-off key goes away
const offCfg = { ...fx, features: { ...fx.features, ownName: false, roleCompany: false, sessionTitle: false } };
assert.deepEqual(keysOf(buildScene(offCfg, fxState())), ['headline', 'tagline']);
const oneOff = { ...fx, features: { ...fx.features, roleCompany: false } };
assert.deepEqual(keysOf(buildScene(oneOff, fxState())), ['headline', 'name', 'sessionTitle', 'tagline']);

// empty input: no texts at all, or empty/whitespace-only texts, add no extra keys
assert.deepEqual(keysOf(buildScene(fx, fxState({ texts: {} }))), ['headline', 'tagline']);
assert.deepEqual(keysOf(buildScene(fx, fxState({ texts: { name: '   ', role: '', sessionTitle: '\t' } }))), ['headline', 'tagline']);

// shipped config: all four text features are off and no headline is set (T-075), so only the tagline remains
const shipped = buildScene(config, { ...initialState(config, new Date('2020-01-01'), 'live'), texts: fxTexts });
assert.deepEqual(keysOf(shipped), ['tagline']);
const shippedCustom = buildScene(config, { ...initialState(config, new Date('2020-01-01'), 'live'), taglineIndex: -1, texts: fxTexts });
assert.equal(shippedCustom.texts.tagline, config.phases.live.taglines[0]); // customTagline off: custom ignored

// customTagline (fixture, feature on): index -1 uses the typed text; empty falls back to taglines[0]
const tagline = (taglineIndex, customTagline) => buildScene(fx, fxState({ taglineIndex, texts: { customTagline } })).texts.tagline;
assert.equal(tagline(-1, 'Hi'), 'Hi');
assert.equal(tagline(-1, ''), fx.phases.live.taglines[0]);
assert.equal(tagline(-1, '   '), fx.phases.live.taglines[0]);
assert.equal(tagline(-1, undefined), fx.phases.live.taglines[0]);
assert.equal(tagline(1, 'Hi'), fx.phases.live.taglines[1]); // custom text only applies at index -1

// export size per format with all text features on
for (const format of ['portrait', 'square', 'story']) {
  const { blob } = await exportBlob(fx, fxState({ format }));
  assert.deepEqual([blob.w, blob.h], [fx.formats[format].width, fx.formats[format].height], format);
}
console.log('format tests passed');
