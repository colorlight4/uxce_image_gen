// Run: node src/step-image.test.mjs — upload outcomes are announced; dropzone wraps the input (focus ring :has()).
import assert from 'node:assert/strict';

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.listeners = {}; this.textContent = ''; this.classList = { add() {}, remove() {} }; }
  setAttribute(k, v) { this.attrs[k] = v; }
  append(...k) { this.kids.push(...k); }
  get firstChild() { return this.kids[0]; }
  addEventListener(t, fn) { this.listeners[t] = fn; }
}
const live = new El('div');
globalThis.document = { createElement: (t) => new El(t), getElementById: (id) => (id === 'live' ? live : null) };
const bmp = { width: 10, height: 10, close() {} };
let fail = false;
globalThis.createImageBitmap = async () => { if (fail) throw new Error('x'); return bmp; };

const { buildImageStep } = await import('./ui/step-image.mjs');
const { createState } = await import('./state.mjs');
const { GENERIC_MESSAGE } = await import('./image-input.mjs');
const state = createState({ imageId: 'a', upload: null, crop: {} });
const group = buildImageStep({ images: [{ id: 'a', file: 'a.jpg', alt: '', label: 'A' }] }, state);

const find = (el, pred) => (pred(el) ? el : el.kids?.map((k) => find(k, pred)).find(Boolean));
const drop = find(group, (e) => e.attrs?.class === 'dropzone');
const input = find(group, (e) => e.attrs?.id === 'upload-input');
const error = find(group, (e) => e.attrs?.class === 'upload-error');
assert.ok(find(drop, (e) => e === input), 'input must be a descendant of .dropzone');
assert.equal(drop.attrs.for, 'upload-input');
assert.equal(error.attrs['aria-live'], undefined, 'error must not be a live region (would be read twice)');

const pick = async () => { input.files = [{ name: 'p.jpg', type: 'image/jpeg' }]; input.listeners.change(); await new Promise((r) => setTimeout(r, 0)); };
state.set({ crops: { portrait: { scale: 2, x: 5, y: 5 } } });
await pick();
assert.deepEqual(state.get().crops, {}, 'upload resets every format crop');
assert.equal(live.textContent, 'Photo uploaded.');
assert.equal(state.get().upload, bmp);
fail = true;
await pick();
assert.equal(live.textContent, GENERIC_MESSAGE);
assert.equal(error.textContent, GENERIC_MESSAGE, 'step-local error text stays visible');
console.log('step-image tests passed');
