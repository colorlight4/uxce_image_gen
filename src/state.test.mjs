import { expandConfig } from './year.mjs';
// Run: node src/state.test.mjs — phase override swaps headline, default image, taglines (T-018).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { initialState, createState, resolvePhase, phasePatch, resolveFeatures, applyPhaseTick } from './state.mjs';
import { buildScene } from './render.mjs';

const config = expandConfig(JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url))));
const now = new Date('2020-01-01');
const scene = (p) => { const s = initialState(config, now, p); return { s, sc: buildScene(config, s) }; };
for (const p of ['pre', 'live', 'post']) {
  const { s, sc } = scene(p);
  assert.equal(s.phase, p); assert.equal(s.phaseIsTest, true);
  assert.equal(sc.texts.headline, config.phases[p].headline);
  assert.equal(sc.texts.tagline, config.phases[p].taglines[1]); // middle of 3 lines (T-119)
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

// resolvePhase: auto boundaries are inclusive (>= start); checked 1 ms either side.
const L = config.phase.auto.liveStart;
const P = config.phase.auto.postStart;
const at = (iso, ms = 0) => new Date(Date.parse(iso) + ms);
assert.equal(Date.parse(L), Date.parse('2027-05-14T15:00:00Z')); // 17:00 Berlin (+02:00)
assert.equal(Date.parse(P), Date.parse('2027-05-16T15:00:00Z'));
assert.deepEqual(resolvePhase(config, at(L, -1)), { phase: 'pre', isTest: false });
assert.deepEqual(resolvePhase(config, at(L, 0)), { phase: 'live', isTest: false });
assert.deepEqual(resolvePhase(config, at(L, 1)), { phase: 'live', isTest: false });
assert.deepEqual(resolvePhase(config, at(P, -1)), { phase: 'live', isTest: false });
assert.deepEqual(resolvePhase(config, at(P, 0)), { phase: 'post', isTest: false });
assert.deepEqual(resolvePhase(config, at(P, 1)), { phase: 'post', isTest: false });

// Fixed modes ignore the clock, at any time.
const withMode = (mode) => ({ ...config, phase: { ...config.phase, mode } });
for (const mode of ['pre', 'live', 'post']) {
  for (const t of [at(L, -1), at(P, 1)]) {
    assert.deepEqual(resolvePhase(withMode(mode), t), { phase: mode, isTest: false });
  }
}

// ?phase= override wins over fixed mode and auto; sets isTest. Empty/unknown falls through.
assert.deepEqual(resolvePhase(withMode('pre'), at(P, 1), 'post'), { phase: 'post', isTest: true });
assert.deepEqual(resolvePhase(withMode('post'), at(L, -1), 'pre'), { phase: 'pre', isTest: true });
assert.deepEqual(resolvePhase(config, at(P, 1), 'live'), { phase: 'live', isTest: true });
assert.deepEqual(resolvePhase(config, at(L, -1), ''), { phase: 'pre', isTest: false });
assert.deepEqual(resolvePhase(config, at(L, -1), 'bogus'), { phase: 'pre', isTest: false });

// phasePatch: null when the phase is unchanged.
const pst = (over) => ({ phase: 'pre', imageId: 'sketching', taglineIndex: 2, upload: null, format: 'portrait', crops: { a: 1 }, ...over });
assert.equal(phasePatch(config, pst({}), at(L, -1)), null);
assert.equal(phasePatch(config, pst({ phase: 'live', imageId: 'audience' }), at(L, 0)), null);

// pre -> live while on pre's default image: swap to live's default, reset tagline and crops.
assert.deepEqual(phasePatch(config, pst({}), at(L, 0)), {
  phase: 'live', taglineIndex: 1, crops: {}, imageId: 'audience',
});

// pre -> live with an upload: photo is kept (no imageId key).
const withUpload = phasePatch(config, pst({ upload: { close() {} } }), at(L, 0));
assert.equal(withUpload.phase, 'live');
assert.equal('imageId' in withUpload, false);
assert.equal('crops' in withUpload, false);

// pre -> live on a user-chosen (non-default) photo: photo is kept.
const chosen = phasePatch(config, pst({ imageId: 'schedule' }), at(L, 0));
assert.equal(chosen.phase, 'live');
assert.equal('imageId' in chosen, false);
assert.equal('crops' in chosen, false);

// Stale state jumping two phases at once lands on post's default.
assert.deepEqual(phasePatch(config, pst({}), at(P, 0)), {
  phase: 'post', taglineIndex: 1, crops: {}, imageId: 'schedule',
});

// T-119: the starting line is the middle one, for any line count; phasePatch uses the NEW phase's count.
const withLines = (n) => { const c = structuredClone(config); c.phases.pre.taglines = Array.from({ length: n }, (_, i) => `Line ${i}`); return c; };
assert.deepEqual([1, 2, 3, 4, 5].map((n) => initialState(withLines(n), at(L, -1), null).taglineIndex), [0, 0, 1, 1, 2]);
const live5 = structuredClone(config); live5.phases.live.taglines = ['a', 'b', 'c', 'd', 'e'];
assert.equal(phasePatch(live5, pst({}), at(L, 0)).taglineIndex, 2); // pre (3 lines) -> live (5 lines)
const pre5 = structuredClone(config); pre5.phases.pre.taglines = ['a', 'b', 'c', 'd', 'e'];
assert.equal(phasePatch(pre5, pst({ phase: 'live' }), at(L, -1)).taglineIndex, 2); // live (3 lines) -> pre (5 lines)

// resolveFeatures: global toggles are the baseline; the phase's features{} overrides per key, in either direction.
const fcfg = (global, liveFeatures) => ({ features: global, phases: { pre: { features: {} }, live: { features: liveFeatures } } });
const G = { ownName: true, roleCompany: false, sessionTitle: false, customTagline: true, variants: false, caption: false };
assert.deepEqual(resolveFeatures(fcfg(G, {}), 'live'), G); // global only
assert.deepEqual(resolveFeatures(fcfg(G, {}), 'pre'), G);
assert.deepEqual(resolveFeatures(fcfg(G, { caption: true }), 'live'), { ...G, caption: true }); // phase override on
assert.deepEqual(resolveFeatures(fcfg(G, { caption: true }), 'pre'), G); // other phases untouched
assert.deepEqual(resolveFeatures(fcfg(G, { ownName: false }), 'live'), { ...G, ownName: false }); // phase override off
assert.deepEqual(resolveFeatures(fcfg(G, { ownName: false }), 'pre'), G);
// unknown key in a phase override: every known toggle keeps its value (schema rejects such keys; see check-config)
const bogus = resolveFeatures(fcfg(G, { notAFeature: true }), 'live');
for (const k of Object.keys(G)) assert.equal(bogus[k], G[k], k);
assert.equal(resolveFeatures(fcfg(G, {}), 'live').notAFeature, undefined); // unknown name never resolves on
// applyPhaseTick: announces once on a change, never when unchanged.
{
  const said = [];
  const st = createState(pst({}));
  assert.equal(applyPhaseTick(config, st, at(L, -1), (m) => said.push(m)), false);
  assert.equal(said.length, 0);
  assert.equal(applyPhaseTick(config, st, at(L, 0), (m) => said.push(m)), true);
  assert.equal(st.get().phase, 'live');
  assert.equal(said.length, 1);
  assert.match(said[0], /^Now showing: during the event\./);
  assert.equal(applyPhaseTick(config, st, at(L, 1), (m) => said.push(m)), false);
  assert.equal(said.length, 1);
}
console.log('state tests passed');
