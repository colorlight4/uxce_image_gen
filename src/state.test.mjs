// Run: node src/state.test.mjs — phase override swaps headline, default image, taglines (T-018).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialState } from './state.mjs';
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
console.log('state tests passed');
