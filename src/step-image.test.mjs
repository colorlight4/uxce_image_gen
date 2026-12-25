// Run: node src/step-image.test.mjs — upload outcomes are announced; dropzone wraps the input
// (focus ring :has()); T-076: after an upload the drop zone becomes a selected "Your photo" tile
// with a thumbnail (object URL, revoked on replace) and "Change"; an organizer pick returns idle.
import assert from 'node:assert/strict';

class El {
  get content() { return { firstChild: new El("svg") }; } // icons.mjs builds SVG via <template>
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.listeners = {}; this.textContent = ''; this.hidden = false; this._cls = new Set(); }
  get classList() { return { add: (...c) => c.forEach((x) => this._cls.add(x)), remove: (...c) => c.forEach((x) => this._cls.delete(x)), toggle: (c, on) => { if (on === undefined ? !this._cls.has(c) : on) this._cls.add(c); else this._cls.delete(c); }, contains: (c) => this._cls.has(c) }; }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'hidden') this.hidden = v !== 'false'; }
  removeAttribute(k) { delete this.attrs[k]; if (k === 'hidden') this.hidden = false; if (k === 'src') this.src = ''; }
  set src(v) { this._src = v; }
  get src() { return this._src ?? ''; }
  append(...k) { this.kids.push(...k); this.textContent = k.filter((x) => typeof x === 'string').join(''); }
  get firstChild() { return this.kids[0]; }
  addEventListener(t, fn) { this.listeners[t] = fn; }
}
const live = new El('div');
globalThis.document = { createElement: (t) => new El(t), getElementById: (id) => (id === 'live' ? live : null) };
const bmp = { width: 10, height: 10, close() {} };
let fail = false;
globalThis.createImageBitmap = async () => { if (fail) throw new Error('x'); return bmp; };
let urlSeq = 0;
const revoked = [];
URL.createObjectURL = () => `blob:obj-${++urlSeq}`;
URL.revokeObjectURL = (u) => revoked.push(u);

const { buildImageStep } = await import('./ui/step-image.mjs');
const { createState } = await import('./state.mjs');
const { GENERIC_MESSAGE } = await import('./image-input.mjs');
const state = createState({ imageId: 'a', upload: null, crop: {} });
const group = buildImageStep({ images: [{ id: 'a', file: 'a.jpg', alt: '', label: 'A' }] }, state);

const find = (el, pred) => (pred(el) ? el : el.kids?.map((k) => find(k, pred)).find(Boolean));
const drop = find(group, (e) => e.attrs?.class === 'dropzone');
const input = find(group, (e) => e.attrs?.id === 'upload-input');
const error = find(group, (e) => e.attrs?.class === 'upload-error');
const idle = find(group, (e) => e.attrs?.class === 'dropzone-idle');
const thumb = find(group, (e) => e.attrs?.class === 'upload-thumb');
const tileLabel = find(group, (e) => e.attrs?.class === 'upload-tile-label');
const change = find(group, (e) => e.attrs?.class === 'upload-tile-change');
assert.ok(find(drop, (e) => e === input), 'input must be a descendant of .dropzone');
assert.equal(drop.attrs.for, 'upload-input');
assert.equal(error.attrs['aria-live'], undefined, 'error must not be a live region (would be read twice)');

// idle state: no uploaded face, no object URL
assert.ok(!drop.classList.contains('is-uploaded'));
assert.equal(idle.hidden, false);
assert.equal(thumb.hidden, true);
assert.equal(tileLabel.hidden, true);
assert.equal(change.hidden, true);
assert.equal(tileLabel.textContent, 'Your photo');
assert.equal(change.textContent, 'Change');
assert.equal(idle.textContent, 'Upload', 'idle upload face reads "Upload"');
assert.equal(find(group, (e) => e.tag === 'h2')?.textContent, 'Your photo', 'step heading reads "Your photo"');
assert.equal(input.attrs['aria-label'], 'Upload your own photo', 'file input keeps an accessible name');
assert.equal(find(group, (e) => e.attrs?.class === 'privacy'), undefined, 'no privacy line under the photos');

const pick = async (name = 'p.jpg') => { input.files = [{ name, type: 'image/jpeg' }]; input.listeners.change(); await new Promise((r) => setTimeout(r, 0)); };
state.set({ crops: { portrait: { scale: 2, x: 5, y: 5 } } });
await pick();
assert.deepEqual(state.get().crops, {}, 'upload resets every format crop');
assert.equal(live.textContent, 'Photo uploaded.');
assert.equal(state.get().upload, bmp);
// uploaded state: selected tile — thumbnail, "Your photo", "Change", idle text hidden
assert.ok(drop.classList.contains('is-uploaded'), 'dropzone shows its selected face');
assert.equal(thumb.hidden, false);
assert.equal(thumb.src, 'blob:obj-1', 'thumbnail uses an object URL of the file');
assert.equal(tileLabel.hidden, false);
assert.equal(change.hidden, false);
assert.equal(idle.hidden, true);
assert.equal(input.attrs['aria-label'], 'Your photo, selected. Change photo', 'uploaded state names the selected photo');
// organizer pick returns the tile to idle and frees the object URL
state.set({ imageId: 'a', upload: null, crops: {} });
assert.ok(!drop.classList.contains('is-uploaded'), 'organizer pick deselects the upload tile');
assert.equal(input.attrs['aria-label'], 'Upload your own photo', 'organizer pick restores the input name');
assert.equal(thumb.hidden, true);
assert.equal(tileLabel.hidden, true);
assert.equal(change.hidden, true);
assert.equal(idle.hidden, false);
assert.deepEqual(revoked, ['blob:obj-1'], 'object URL revoked when the tile returns to idle');
// a second upload replaces the first thumbnail and revokes the old URL
await pick('q.jpg');
assert.equal(thumb.src, 'blob:obj-2');
await pick('r.jpg');
assert.deepEqual(revoked, ['blob:obj-1', 'blob:obj-2'], 'replacing an upload revokes the old thumbnail URL');
assert.equal(thumb.src, 'blob:obj-3');
// decode failure: previous tile stays, error announced
fail = true;
const wasUploaded = drop.classList.contains('is-uploaded');
await pick('bad.jpg');
assert.equal(live.textContent, GENERIC_MESSAGE);
assert.equal(error.textContent, GENERIC_MESSAGE, 'step-local error text stays visible');
assert.equal(drop.classList.contains('is-uploaded'), wasUploaded, 'failed upload keeps the previous state');
console.log('step-image tests passed');
