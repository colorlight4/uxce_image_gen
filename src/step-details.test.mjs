// Run: node src/step-details.test.mjs — text-feature inputs follow resolveFeatures, incl. a live phase swap (T-029).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.listeners = {}; this.value = ''; this.hidden = false; }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'hidden') this.hidden = true; }
  append(...k) { this.kids.push(...k.map((x) => (typeof x === 'string' ? { text: x } : x))); }
  replaceChildren(...k) { this.kids = []; this.append(...k); }
  addEventListener(t, fn) { this.listeners[t] = fn; }
  focus() { document.activeElement = this; }
  contains(n) { return this === n || this.all().includes(n); }
  all() { return this.kids.flatMap((k) => (k.all ? [k, ...k.all()] : [])); }
  querySelectorAll(sel) { const n = sel.match(/name="(\w+)"/)[1]; return this.all().filter((e) => e.tag === 'input' && e.attrs.name === n); }
}
globalThis.document = { createElement: (t) => new El(t) };
const { createState, initialState } = await import('./state.mjs');
const { buildTaglineStep } = await import('./ui/step-tagline.mjs');
const { buildScene } = await import('./render.mjs');
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const textInputs = (g) => g.all().filter((e) => e.tag === 'input' && e.attrs.type === 'text');

// shipped config: all off → only tagline radios, no text inputs, no "Write your own"
const shipped = read('../config/fixtures/2027.json');
const g0 = buildTaglineStep(shipped, createState(initialState(shipped, new Date('2020-01-01'), 'live')));
assert.equal(textInputs(g0).length, 0);
assert.equal(g0.querySelectorAll('input[name="tagline"]').length, shipped.phases.live.taglines.length);

// fixture: name, role, sessionTitle + custom input appear; typing reaches state/scene
const fx = read('../config/fixtures/all-features.json');
const st = createState(initialState(fx, new Date('2020-01-01'), 'live'));
const g1 = buildTaglineStep(fx, st);
assert.equal(textInputs(g1).length, 4);
assert.equal(g1.querySelectorAll('input[name="tagline"]').length, fx.phases.live.taglines.length + 1);
const [custom, name] = [textInputs(g1)[0], textInputs(g1)[1]];
assert.equal(custom.hidden, true);
name.value = 'Ada'; name.listeners.input();
assert.equal(buildScene(fx, st.get()).texts.name, 'Ada');
g1.listeners.change({ target: { name: 'tagline', value: '-1' } });
assert.equal(custom.hidden, false);

// live phase swap: a phase override switches inputs off, and back on
const sw = structuredClone(fx);
sw.phases.post.features = { ownName: false, roleCompany: false, sessionTitle: false, customTagline: false };
const ss = createState(initialState(sw, new Date('2020-01-01'), 'live'));
const g2 = buildTaglineStep(sw, ss);
assert.equal(textInputs(g2).length, 4);
ss.set({ phase: 'post', taglineIndex: 0 });
assert.equal(textInputs(g2).length, 0);
ss.set({ phase: 'live' });
assert.equal(textInputs(g2).length, 4);
// focus inside the group survives a phase rebuild (T-064); focus outside is left alone
const rad = () => g2.querySelectorAll('input[name="tagline"]');
document.activeElement = rad()[0];
ss.set({ phase: 'post' });
assert.ok(rad().includes(document.activeElement) && document.activeElement !== undefined);
document.activeElement = null;
ss.set({ phase: 'live' });
assert.equal(document.activeElement, null);
console.log('step-details tests passed');
