// Run: node src/poster-rail.test.mjs — T-120/T-121: one poster per line, rebuilt on a phase change, a tap or a swipe sets
// taglineIndex, nothing is drawn while the rail is hidden, and the photo can be moved only in the move mode.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const WIDTH = 300; // rail; posters are 200 wide with a gap of 20, so poster i is centred at scrollLeft = i * 220
const drawn = []; // texts drawn, in order
const ctx = new Proxy({}, { get: (t, k) => (k === 'fillText' ? (text) => drawn.push(text) : k === 'measureText' ? () => ({ width: 10 }) : () => {}), set: () => true });
class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.listeners = {}; this.hidden = false; this.cls = new Set(); this.style = { setProperty() {} }; this.clientWidth = 200; this.scrolls = []; }
  get classList() { return { toggle: (c, on) => (on ? this.cls.add(c) : this.cls.delete(c)) }; }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'hidden') this.hidden = true; }
  append(...k) { this.kids.push(...k); }
  replaceChildren(...k) { this.kids = k; k.forEach((el, i) => { el.offsetLeft = 50 + i * 220; el.offsetWidth = 200; }); }
  addEventListener(t, fn) { this.listeners[t] = fn; }
  getContext() { return ctx; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 200, height: 250 }; }
  setPointerCapture() {}
  scrollTo(o) { this.scrolls.push(o); }
  focus() { document.activeElement = this; }
}
const observers = [];
globalThis.document = { createElement: (t) => new El(t), addEventListener() {}, activeElement: null };
globalThis.window = { devicePixelRatio: 1 };
globalThis.requestAnimationFrame = (fn) => setTimeout(fn, 0);
globalThis.cancelAnimationFrame = clearTimeout;
globalThis.ResizeObserver = class { constructor(fn) { observers.push(fn); } observe() {} };
globalThis.Image = class { decode() { return Promise.reject(new Error('gone')); } }; // missing files: the texts are still drawn

const { buildPosterRail } = await import('./ui/poster-rail.mjs');
const { buildCropControl } = await import('./ui/crop-control.mjs');
const { createState, initialState } = await import('./state.mjs');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const config = JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url)));
config.phases.live.taglines = ['L1', 'L2', 'L3', 'L4', 'L5']; // another number of lines than pre
const upper = (lines) => lines.map((l) => l.toUpperCase());

const state = createState(initialState(config, new Date('2020-01-01'), 'pre'));
const { el: rail, dots, hint } = buildPosterRail(config, state);
rail.clientWidth = WIDTH;
const inputs = () => rail.kids.map((card) => card.kids[0]);
const checked = () => inputs().map((i) => i.checked).indexOf(true);

// Number of posters, accessible names, starting line
assert.equal(rail.attrs.role, 'radiogroup');
assert.equal(rail.attrs['aria-label'], 'Text');
assert.deepEqual(inputs().map((i) => [i.attrs.type, i.attrs.name, i.attrs['aria-label']]), config.phases.pre.taglines.map((l) => ['radio', 'card', l]));
assert.equal(dots.kids.length, 3);
assert.equal(checked(), 1, 'starts at the middle line');

// Draws one poster per line, each with its own text; another line alone redraws nothing
await wait(20);
assert.deepEqual(drawn, upper(config.phases.pre.taglines));
drawn.length = 0;
rail.scrolls.length = 0;

// A tap (the radio's change event) sets the line and scrolls to it with the CSS behaviour
rail.listeners.change({ target: { name: 'card', value: '2' } });
assert.equal(state.get().taglineIndex, 2);
assert.equal(checked(), 2);
assert.deepEqual([...rail.kids[2].cls], ['on']);
assert.deepEqual(rail.scrolls, [{ left: 440, behavior: 'auto' }]);
await wait(20);
assert.deepEqual(drawn, [], 'the posters stay the same');

// A swipe sets the line as soon as another poster is nearest, and does not scroll the rail again
const swipeTo = (left) => { rail.scrollLeft = left; rail.listeners.scroll(); };
rail.listeners.pointerdown();
swipeTo(340);
assert.equal(state.get().taglineIndex, 2, 'not past the middle yet');
swipeTo(320);
assert.equal(state.get().taglineIndex, 1, 'set while the rail still moves');
swipeTo(10);
assert.equal(state.get().taglineIndex, 0);
assert.equal(rail.scrolls.length, 1);
await wait(150);

// The rail's own glide from the first to the last poster never sets the one in between
const seen = [];
state.subscribe((s) => seen.push(s.taglineIndex));
rail.listeners.change({ target: { name: 'card', value: '2' } });
for (const left of [10, 220, 440]) swipeTo(left);
await wait(150);
assert.deepEqual(seen, [2]);
rail.listeners.wheel(); // after it, a swipe counts at once again
swipeTo(0);
assert.equal(state.get().taglineIndex, 0);
await wait(150);

// Own text (customTagline): no poster for it, the rail steps aside
state.set({ taglineIndex: -1 });
assert.deepEqual([rail.hidden, dots.hidden, hint.hidden], [true, true, true]);
state.set({ taglineIndex: 0 });
assert.equal(rail.hidden, false);

// Phase change: new posters, jump to the new line, focus stays in the group
inputs()[0].focus();
state.set({ phase: 'live', taglineIndex: 2 });
assert.deepEqual(inputs().map((i) => i.attrs['aria-label']), ['L1', 'L2', 'L3', 'L4', 'L5']);
assert.equal(dots.kids.length, 5);
assert.deepEqual(rail.scrolls.at(-1), { left: 440, behavior: 'instant' });
assert.equal(document.activeElement, inputs()[2]);

// Two changes in a row: the older drawing is dropped
await wait(20);
drawn.length = 0;
state.set({ imageId: 'schedule' });
observers[0](); // starts drawing at once
state.set({ imageId: 'audience' });
await wait(20);
assert.deepEqual(drawn, ['L1', 'L2', 'L3', 'L4', 'L5'], 'drawn once, not twice');

// Hidden (desktop, move mode): nothing is drawn and no scroll event changes the line; shown again: drawn at once
drawn.length = 0;
rail.clientWidth = 0;
rail.scrollLeft = 0;
state.set({ imageId: 'sketching' });
rail.listeners.scroll();
await wait(150);
assert.deepEqual(drawn, []);
assert.equal(state.get().taglineIndex, 2);
rail.clientWidth = WIDTH;
observers[0]();
await wait(20);
assert.equal(drawn.length, 5);

// The move mode blocks and allows the crop: drag, pinch, keys and the slider
{
  const st = createState({ ...state.get(), upload: { width: 2000, height: 2000 } });
  const canvas = new El('canvas');
  const { el, open } = buildCropControl(config, st, canvas);
  const slider = el.kids[1];
  const done = el.kids.at(-1);
  const pointer = (type, id, x, y) => canvas.listeners[type]({ pointerId: id, clientX: x, clientY: y });
  let prevented = 0;
  const gestures = {
    drag: () => { pointer('pointerdown', 1, 100, 100); pointer('pointermove', 1, 100, 110); pointer('pointerup', 1, 100, 110); },
    pinch: () => { pointer('pointerdown', 1, 90, 100); pointer('pointerdown', 2, 110, 100); pointer('pointermove', 2, 120, 100); pointer('pointermove', 2, 160, 100); pointer('pointerup', 1, 0, 0); pointer('pointerup', 2, 0, 0); },
    arrow: () => canvas.listeners.keydown({ key: 'ArrowUp', preventDefault: () => prevented++ }),
    plus: () => canvas.listeners.keydown({ key: '+', preventDefault: () => prevented++ }),
    slider: () => { slider.value = 3; slider.listeners.input(); },
  };
  const moves = async (name) => { st.set({ crops: {} }); gestures[name](); await wait(0); return !!st.get().crops.portrait; };
  const all = async () => Object.fromEntries(await Object.keys(gestures).reduce(async (p, n) => [...await p, [n, await moves(n)]], Promise.resolve([])));
  const every = (on) => Object.fromEntries(Object.keys(gestures).map((n) => [n, on]));
  assert.deepEqual(await all(), every(false), 'outside the mode nothing moves the photo');
  assert.equal(prevented, 0, 'and the keys keep their normal job');
  open.listeners.click();
  assert.deepEqual(await all(), every(true), 'in the mode everything does');
  pointer('pointerdown', 1, 100, 100); // a finger is still down when the mode ends
  done.listeners.click();
  st.set({ crops: {} });
  pointer('pointermove', 1, 100, 150);
  await wait(0);
  assert.deepEqual(st.get().crops, {}, '"Done" ends a running drag');
}
console.log('poster-rail tests passed');
