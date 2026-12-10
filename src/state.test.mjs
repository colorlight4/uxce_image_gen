// Run: node src/state.test.mjs — phase override swaps headline, default image, taglines (T-018).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialState, createState } from './state.mjs';
import { buildScene } from './render.mjs';

const config = JSON.parse(readFileSync(new URL('../config/2027.json', import.meta.url)));
const now = new Date('2020-01-01');
const scene = (p) => { const s = initialState(config, now, p); return { s, sc: buildScene(config, s) }; };
for (const p of ['pre', 'live', 'post']) {
  const { s, sc } = scene(p);
  assert.equal(s.phase, p); assert.equal(s.phaseIsTest, true);
  assert.equal(sc.texts.headline, config.phases[p].headline);
  assert.equal(sc.texts.tagline, config.phases[p].taglines[0]);
  assert.equal(s.imageId, config.phases[p].defaultImage);
}
assert.equal(scene(null).s.phaseIsTest, false);
assert.equal(scene('bogus').s.phaseIsTest, false);

// Replaced upload bitmaps are closed exactly once; the current one never.
const bmp = () => ({ closes: 0, close() { this.closes++; } });
const [a, b] = [bmp(), bmp()];
const st = createState({ upload: null, imageId: 'x', crop: {} });
st.set({ upload: a });
st.set({ crop: { scale: 2 } }); // unrelated change
assert.equal(a.closes, 0);
st.set({ upload: b }); // upload -> upload
assert.deepEqual([a.closes, b.closes], [1, 0]);
st.set({ imageId: 'y' }); // phase/default image change keeps the upload
assert.equal(b.closes, 0);
st.set({ upload: null, imageId: 'z' }); // upload -> organizer photo
assert.deepEqual([a.closes, b.closes], [1, 1]);
console.log('state tests passed');
