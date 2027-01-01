// Run: node src/step-extras.test.mjs — variants + caption (T-029, session 4).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.listeners = {}; this.value = ''; this.hidden = false; this.selected = false; }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'hidden') this.hidden = true; if (k === 'value') this.value = v; }
  append(...k) { this.kids.push(...k.map((x) => (typeof x === 'string' ? { text: x } : x))); }
  replaceChildren(...k) { this.kids = []; this.append(...k); }
  addEventListener(t, fn) { this.listeners[t] = fn; }
  focus() {}
  select() { this.selected = true; }
  all() { return this.kids.flatMap((k) => (k.all ? [k, ...k.all()] : [])); }
  querySelectorAll(sel) { const n = sel.match(/name="(\w+)"/)[1]; return this.all().filter((e) => e.tag === 'input' && e.attrs.name === n); }
}
const live = { textContent: '' };
globalThis.document = { createElement: (t) => new El(t), getElementById: () => live };
const { expandConfig } = await import('./year.mjs');
const { createState, initialState, phasePatch } = await import('./state.mjs');
const { buildScene } = await import('./render.mjs');
const { buildLook, buildCaptionBlock } = await import('./ui/step-extras.mjs');
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url)));
const fx = read('../config/fixtures/all-features.json');
const shipped = expandConfig(read('../config/fixtures/2027.json'));
const mk = (cfg) => createState(initialState(cfg, new Date('2020-01-01'), 'live'));

// scene: variant colours + portrait mask override; square keeps default mask; survives format switch
const st = mk(fx);
assert.equal(st.get().variant, 'default');
const base = buildScene(fx, st.get());
st.set({ variant: 'dark' });
const dark = buildScene(fx, st.get());
assert.equal(dark.colors.paper, '#141414');
assert.equal(dark.colors.ink, '#FAF7F2');
assert.equal(dark.colors.accent, base.colors.accent);
assert.equal(dark.files.mask, 'assets/2027/masks/story.png');
assert.equal(buildScene(fx, st.get(), 'square').files.mask, fx.formats.square.mask);
st.set({ format: 'square' });
assert.equal(buildScene(fx, st.get()).colors.paper, '#141414');
const patch = phasePatch({ ...fx, phase: { mode: 'post' } }, st.get(), new Date());
assert.equal(patch.variant, undefined); // phase swap leaves the look alone

// feature off → first variant even if state says otherwise
const off = { ...fx, features: { ...fx.features, variants: false } };
assert.equal(buildScene(off, { ...st.get(), format: 'portrait' }).colors.paper, base.colors.paper);

// Look radiogroup
const look = buildLook(fx, st);
assert.equal(look.querySelectorAll('input[name="variant"]').length, 2);
assert.equal(look.querySelectorAll('input[name="variant"]').find((r) => r.checked).value, 'dark');
look.listeners.change({ target: { name: 'variant', value: 'default' } });
assert.equal(st.get().variant, 'default');

// caption block: filled, custom tagline, upload alt, copy + fallback
const cap = buildCaptionBlock(fx, st);
const [ta, alt] = cap.all().filter((e) => e.tag === 'textarea');
assert.equal(ta.value, `I'm pitching at right now UXcamp Europe 2027 — #uxce27 #uxcampeurope · uxcampeurope.org`);
assert.equal(alt.value, fx.images.find((i) => i.id === 'audience').alt);
st.set({ taglineIndex: -1, texts: { customTagline: 'Hello from me' }, upload: { close() {} } });
assert.ok(ta.value.startsWith('Hello from me UXcamp'));
assert.equal(alt.value, 'Your own photo');
const btn = cap.all().find((e) => e.tag === 'button');
let copied;
Object.defineProperty(globalThis, 'navigator', { value: { clipboard: { writeText: async (t) => { copied = t; } } }, configurable: true });
await btn.listeners.click();
assert.equal(copied, ta.value);
assert.equal(live.textContent, 'Caption copied.');
Object.defineProperty(globalThis, 'navigator', { value: {}, configurable: true });
await btn.listeners.click();
assert.ok(ta.selected);

// shipped config: no Look, no caption nodes; scene unchanged
const s0 = mk(shipped);
assert.equal(buildLook(shipped, s0).all().length, 0);
assert.equal(buildCaptionBlock(shipped, s0).all().length, 0);
assert.deepEqual(buildScene(shipped, s0.get()).colors, { ...shipped.brand.colors, onAccent: '#ffffff' });
console.log('step-extras tests passed');
