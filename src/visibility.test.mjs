// Run: node src/visibility.test.mjs — T-068/T-069/T-070 visibility rules: picker <2 formats hidden, crop control per organizerCrop/upload, button labels per device mode.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

class El {
  get content() { return { firstChild: new El("svg") }; } // icons.mjs builds SVG via <template>
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.listeners = {}; this.textContent = ''; this.hidden = false; this.disabled = false; }
  setAttribute(k, v) { this.attrs[k] = v; if (k === 'hidden') this.hidden = v !== 'false'; else this[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...k) { this.kids.push(...k); this.textContent = k.filter((x) => typeof x === 'string').join(''); }
  replaceChildren(...k) { this.kids = k; }
  get firstChild() { return this.kids[0]; }
  querySelectorAll() { return []; }
  addEventListener(t, fn) { this.listeners[t] = fn; }
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; }
  focus() {}
  select() {}
  click() { this.clicked = true; }
}
const live = new El('div');
globalThis.document = { createElement: (t) => new El(t), getElementById: (id) => (id === 'live' ? live : null) };
URL.createObjectURL = () => 'blob:stub';
URL.revokeObjectURL = () => {};

const { buildFormatPicker } = await import('./ui/format-picker.mjs');
const { buildCropControl } = await import('./ui/crop-control.mjs');
const { buildDownloadStep } = await import('./ui/step-download.mjs');
const { createState, initialState } = await import('./state.mjs');

const config = JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url)));
const clone = () => structuredClone(config);
const all = (el, out = []) => {
  out.push(el);
  (el.kids ?? []).forEach((k) => { if (typeof k === 'object') all(k, out); });
  return out;
};
const cls = (e, name) => (e.attrs?.class ?? '').split(' ').includes(name);

// ---------- 1. buildFormatPicker ----------
{
  const state = createState(initialState(config, new Date('2020-01-01'), 'live'));

  // shipped 2027 config: only portrait enabled -> hidden, no radios
  const hiddenPicker = buildFormatPicker(config, state);
  assert.equal(hiddenPicker.hidden, true, 'one enabled format: picker hidden');
  assert.equal(all(hiddenPicker).filter((e) => e.attrs?.type === 'radio').length, 0, 'one enabled format: no radios in DOM');

  // empty formats -> hidden, no radios (no crash on Object.entries({}))
  const emptyCfg = clone();
  emptyCfg.formats = {};
  const emptyPicker = buildFormatPicker(emptyCfg, state);
  assert.equal(emptyPicker.hidden, true, 'no formats: picker hidden');
  assert.equal(all(emptyPicker).filter((e) => e.attrs?.type === 'radio').length, 0, 'no formats: no radios');

  // deliberately wrong input: story explicitly disabled must not show up as a choice
  const wrongCfg = clone();
  wrongCfg.formats.story.enabled = false;
  const wrongPicker = buildFormatPicker(wrongCfg, state);
  assert.equal(wrongPicker.hidden, true, 'story disabled: still hidden');
  assert.ok(!all(wrongPicker).some((e) => e.textContent === 'Story 9:16'), 'disabled story is not offered');

  // re-enable path: story on -> 2 choices with visible labels
  const cfg = clone();
  cfg.formats.story.enabled = true;
  const picker = buildFormatPicker(cfg, state);
  assert.equal(picker.hidden, false, 'two enabled formats: picker shown');
  const choices = all(picker).filter((e) => cls(e, 'choice-format'));
  assert.equal(choices.length, 2, 'two enabled formats: two choices');
  const labels = choices.map((c) => c.kids.find((k) => k.tag === 'span').textContent);
  assert.deepEqual(labels, ['Post 4:5', 'Story 9:16'], 'visible labels: word first, ratio second');
  const radios = all(picker).filter((e) => e.attrs?.type === 'radio');
  assert.deepEqual(radios.map((r) => r.attrs.name), ['format', 'format']);
  assert.deepEqual(radios.map((r) => r.attrs.value), ['portrait', 'story']);
  assert.equal(radios[0].checked, true, 'current format (portrait) is checked');
  assert.equal(radios[1].checked, false);

  // change event on the group writes the format to the store
  picker.listeners.change({ target: { value: 'story' } });
  assert.equal(state.get().format, 'story', 'change event sets state.format');
  assert.equal(radios[1].checked, true, 'store change re-syncs the checked radio');
  assert.equal(radios[0].checked, false);
}

// ---------- 2. buildCropControl ----------
{
  const makeState = (patch = {}) => {
    let s = { upload: null, crops: {}, format: 'portrait', imageId: 'x', ...patch };
    const subs = new Set();
    return {
      get: () => s,
      set(p) { s = { ...s, ...p }; subs.forEach((fn) => fn(s)); },
      subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    };
  };
  const cropCfg = (organizerCrop) => {
    const c = clone();
    c.features.organizerCrop = organizerCrop;
    return c;
  };

  // T-121: the move mode. Zoom slider and "Done" show only in it; the button that opens it needs an own photo or organizerCrop.
  const keys = {};
  document.addEventListener = (t, fn) => { keys[t] = fn; };
  const make = (cfg, state) => {
    const canvas = new El('canvas');
    const { el, open } = buildCropControl(cfg, state, canvas);
    const done = all(el).find((e) => e.textContent === 'Done');
    const focused = [];
    open.focus = () => focused.push('open');
    done.focus = () => focused.push('done');
    return { canvas, el, open, done, focused };
  };
  const isOff = (c, why) => { assert.equal(c.el.hidden, true, `${why}: slider hidden`); assert.equal(c.canvas.tabIndex, -1, `${why}: canvas not in the tab order`); };
  const isOn = (c, why) => { assert.equal(c.el.hidden, false, `${why}: slider shown`); assert.equal(c.open.hidden, true, `${why}: button hidden`); assert.equal(c.canvas.tabIndex, 0, `${why}: canvas in the tab order`); };

  // (a) event photo, organizerCrop off -> no button, no mode
  {
    const state = makeState();
    const c = make(cropCfg(false), state);
    isOff(c, '(a) event photo');
    assert.equal(c.open.hidden, true, '(a) event photo, organizerCrop off: no button');
    assert.equal(c.canvas.attrs['aria-describedby'], 'crop-help', 'canvas is described by the help text');

    // (b) own photo -> the button shows, the mode starts only on its click; focus goes to "Done"
    state.set({ upload: {} });
    assert.equal(c.open.hidden, false, '(b) own photo: button shown');
    isOff(c, '(b) own photo, no click yet');
    c.open.listeners.click();
    isOn(c, '(b) after the click');
    assert.deepEqual(c.focused, ['done']);

    // (c) "Done" and Escape end it, focus goes back to the button; Escape outside the mode does nothing
    c.done.listeners.click();
    isOff(c, '(c) Done');
    assert.equal(c.open.hidden, false, '(c) Done: button is back');
    c.open.listeners.click();
    keys.keydown({ key: 'Escape' });
    isOff(c, '(c) Escape');
    keys.keydown({ key: 'Escape' });
    assert.deepEqual(c.focused, ['done', 'open', 'done', 'open']);

    // (d) another own photo keeps the mode; an event photo ends it and leaves the focus in the photo row
    c.open.listeners.click();
    state.set({ upload: {} });
    isOn(c, '(d) another own photo');
    state.set({ upload: null });
    isOff(c, '(d) event photo chosen');
    assert.equal(c.open.hidden, true, '(d) event photo chosen: no button');
    assert.equal(c.focused.at(-1), 'done', '(d) focus is not moved');
  }

  // (e) organizerCrop on: event photos can be moved too, and choosing another one ends the mode
  {
    const state = makeState();
    const c = make(cropCfg(true), state);
    assert.equal(c.open.hidden, false, '(e) organizerCrop on: button shown');
    c.open.listeners.click();
    isOn(c, '(e)');
    state.set({ crops: { portrait: { scale: 2, x: 0, y: 0 } } });
    isOn(c, '(e) moving the photo keeps the mode');
    state.set({ imageId: 'y', crops: {} });
    isOff(c, '(e) another event photo');
  }

  // deliberately wrong input: organizerCrop as the string 'true' must not enable it
  {
    const badCfg = clone();
    badCfg.features.organizerCrop = 'true';
    assert.equal(make(badCfg, makeState()).open.hidden, true, 'organizerCrop "true" (string) is not the boolean true');
  }
}

// ---------- 3. buildDownloadStep ----------
{
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const exportBlob = async () => ({ blob: { size: 1000 }, mimeType: 'image/jpeg' });
  const build = (matches, nav) => {
    const state = createState(initialState(config, new Date('2020-01-01'), 'live'));
    const root = buildDownloadStep(config, state, Promise.resolve({ ok: true }), {
      exportBlob, nav, delay: 5, matchMedia: () => ({ matches }),
    });
    const buttons = all(root).filter((e) => e.tag === 'button');
    // by role, not position: "Copy hashtags" (T-089) now sits in the bar between the two
    const primary = buttons.find((b) => cls(b, 'btn-primary'));
    const secondary = buttons.find((b) => cls(b, 'btn-secondary') && !cls(b, 'btn-small'));
    const labelOf = (b) => b.kids.find((k) => k.attrs?.class === 'btn-label').textContent;
    const msg = all(root).find((e) => cls(e, 'export-msg'));
    return { primary, secondary, labelOf, msg, root, state };
  };
  const shareNav = { share: async () => {}, canShare: () => true };

  // T-103: the bar is observed by its border box; its padding grows (safe area) while the content box stays the same
  {
    const seen = [];
    globalThis.ResizeObserver = class { observe(el, opts) { seen.push([el, opts]); } };
    build(false, shareNav);
    delete globalThis.ResizeObserver;
    assert.deepEqual(seen.filter(([el]) => cls(el, 'cta-bar')).map(([, opts]) => opts), [{ box: 'border-box' }], 'cta-bar observed as border-box');
  }

  // T-115: --bar-h leaves out the bottom padding (the safe area), but follows the content
  {
    let resize, barH, pad = 14, content = 75;
    globalThis.ResizeObserver = class { constructor(cb) { this.cb = cb; } observe(el) { if (cls(el, 'cta-bar')) { resize = this.cb; Object.defineProperty(el, 'offsetHeight', { get: () => content + pad }); } } };
    globalThis.getComputedStyle = () => ({ paddingBottom: `${pad}px` });
    document.documentElement = { style: { setProperty: (name, value) => { if (name === '--bar-h') barH = value; } } };
    build(false, shareNav);
    const after = (p, c) => { pad = p; content = c; resize(); return barH; };
    assert.equal(after(14, 75), '75px', 'bar height without its bottom padding');
    assert.equal(after(34, 75), '75px', 'padding 14 -> 34: unchanged');
    assert.equal(after(34, 135), '135px', 'content grows: --bar-h grows');
    delete globalThis.ResizeObserver;
    delete globalThis.getComputedStyle;
    delete document.documentElement;
  }

  // desktop + share-capable
  {
    const { primary, secondary, labelOf, msg, root } = build(true, shareNav);
    assert.equal(primary.attrs['aria-disabled'], 'true', 'preparing: primary aria-disabled');
    assert.equal(labelOf(primary), 'Download image', 'preparing: label keeps "Download image" on desktop');
    await wait(50);
    assert.equal(primary.attrs['aria-disabled'], 'false', 'ready: primary enabled');
    assert.equal(labelOf(primary), 'Download image', 'desktop primary label');
    assert.equal(secondary.hidden, false, 'desktop + canShare: secondary visible');
    assert.equal(secondary.textContent, 'Share image', 'desktop secondary label');
    assert.equal(msg.hidden, true, 'export-msg hidden while empty');
    primary.listeners.click(); // desktop primary = download, which sets the saved message
    assert.equal(msg.hidden, false, 'export-msg visible once it has text');
    assert.ok(msg.textContent.startsWith('Saved.'), 'export-msg carries the saved message');
    // T-089: the result and its follow-up share one row in the bar; nothing new appears in the page flow
    const row = all(root).find((e) => cls(e, 'export-result'));
    const copyTags = all(row).find((e) => e.tag === 'button');
    assert.ok(all(all(root).find((e) => cls(e, 'cta-bar'))).includes(row), 'result row lives in the cta-bar');
    assert.ok(all(row).includes(msg), 'message is in the result row');
    assert.equal(copyTags?.textContent, 'Copy hashtags', '"Copy hashtags" is in the result row');
    assert.equal(copyTags.hidden, false, '"Copy hashtags" shows after a save');
  }

  // T-102: idle -> saved -> copied -> idle
  {
    const { primary, msg, root, state } = build(true, { ...shareNav, clipboard: { writeText: async () => {} } });
    const row = all(root).find((e) => cls(e, 'export-result'));
    const hint = all(row).find((e) => cls(e, 'export-hint'));
    const copyTags = all(row).find((e) => e.tag === 'button');
    const rowClass = () => row.attrs.class;
    assert.equal(hint.hidden, false, 'idle: static hint shows');
    assert.ok(hint.attrs.role !== 'status' && !all(msg).includes(hint), 'hint is outside the status paragraph');
    assert.equal(copyTags.hidden, false, 'idle: "Copy hashtags" always visible');
    assert.ok(!rowClass().includes('is-saved'));
    await wait(50);
    primary.listeners.click();
    assert.equal(hint.hidden, true, 'saved: hint hidden');
    assert.ok(msg.textContent.startsWith('Saved. Post it with #uxce'), 'saved message');
    assert.ok(rowClass().includes('is-saved'), 'saved: row gets is-saved');
    await copyTags.listeners.click();
    assert.equal(msg.textContent, 'Copied. Paste them into your post.');
    assert.ok(!rowClass().includes('is-saved'), 'copied: is-saved removed');
    primary.listeners.click(); // save again, then a state change brings the row back to idle
    assert.ok(rowClass().includes('is-saved'));
    state.set({ taglineIndex: 1 });
    assert.equal(hint.hidden, false, 'idle again after a change: hint back');
    assert.equal(msg.hidden, true);
    assert.ok(!rowClass().includes('is-saved'));
  }

  // touch + share-capable
  {
    const { primary, secondary, labelOf } = build(false, shareNav);
    assert.equal(labelOf(primary), 'Save or share', 'preparing (touch): label is the action, not "Preparing image…"');
    await wait(50);
    assert.equal(labelOf(primary), 'Save or share', 'touch + canShare: primary "Save or share"');
    assert.equal(secondary.hidden, false, 'touch + canShare: secondary visible');
    assert.equal(secondary.textContent, 'Download image', 'touch secondary label');
  }

  // touch + no share support
  {
    const { primary, secondary, labelOf } = build(false, {});
    await wait(50);
    assert.equal(labelOf(primary), 'Download image', 'touch without share: primary "Download image"');
    assert.equal(secondary.hidden, true, 'touch without share: secondary hidden');
  }

  // deliberately wrong input: a nav whose canShare throws must fall back to download, not crash
  {
    const { primary, secondary, labelOf } = build(false, { share: async () => {}, canShare: () => { throw new Error('nope'); } });
    await wait(50);
    assert.equal(labelOf(primary), 'Download image', 'throwing canShare: falls back to "Download image"');
    assert.equal(secondary.hidden, true, 'throwing canShare: no secondary share button');
  }
}

console.log('visibility tests passed');
