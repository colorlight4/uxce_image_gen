// Run: node src/export.test.mjs — drives the real download click handler with minimal DOM/canvas stubs.
// Regression: handler once passed the state store (not state.get()) into export → "reading 'taglines'" error.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, initialState } from './state.mjs';

const config = JSON.parse(readFileSync(new URL('../config/2027.json', import.meta.url)));
const noopCtx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const els = [];
class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.listeners = {}; this.kids = []; this.textContent = ''; els.push(this); }
  setAttribute(k, v) { this.attrs[k] = v; }
  removeAttribute(k) { delete this.attrs[k]; }
  append(...k) { this.kids.push(...k); }
  addEventListener(t, fn) { this.listeners[t] = fn; }
  replaceChildren(...k) { this.kids = k; }
  querySelectorAll() { return []; }
  click() { this.clicked = true; }
  focus() {}
  select() { this.selected = true; }
  getContext() { return noopCtx; }
  toBlob(cb, type) { cb({ type, size: 1000 }); }
}
globalThis.document = { createElement: (t) => new El(t), getElementById: () => null };
globalThis.Image = class { set src(v) { this._s = v; } decode() { return Promise.resolve(); } get naturalWidth() { return 100; } get naturalHeight() { return 100; } };
globalThis.fetch = async () => ({ ok: true, text: async () => '<svg viewBox="0 0 10 10"></svg>' });
URL.createObjectURL = () => 'blob:stub';
URL.revokeObjectURL = () => {};

const { buildDownloadStep, buildInAppNotice } = await import('./ui/step-download.mjs');
const state = createState(initialState(config, new Date('2020-01-01'), 'live'));
let exports = 0;
const spy = async (...a) => { exports++; return (await import('./export.mjs')).exportBlob(...a); };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const nav = { share: async () => {}, canShare: () => true };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav, delay: 5 });
const [btn, secondary] = els.filter((e) => e.tag === 'button');
const msg = els.find((e) => e.tag === 'p');
assert.ok(btn.disabled && btn.textContent === 'Preparing image…', 'button must be disabled while preparing');
await wait(50);
assert.ok(!btn.disabled && btn.textContent === 'Share image' && !secondary.hidden, 'share mode when canShare is true');
const before = exports;
assert.ok(before >= 1);
await btn.listeners.click();
assert.equal(exports, before, 'tap path must not call exportBlob');
assert.equal(msg.textContent, '', 'cancelled/successful share shows no message');
// state change → stale at once, ready again after the debounce
state.set({ taglineIndex: 1 });
assert.ok(btn.disabled && btn.textContent === 'Preparing image…', 'stale blob must disable the button');
await wait(50);
assert.ok(!btn.disabled);
secondary.listeners.click();
assert.ok(els.find((e) => e.tag === 'a')?.clicked, 'download anchor was not clicked');
assert.match(msg.textContent, /^Done/);
// no announce() channel: only the status paragraph carries the result
assert.ok(!/error-card/.test(msg.className), `export failed: ${msg.textContent}`);

// canShare false → single "Download image" button
els.length = 0;
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: {}, delay: 5 });
const [only, sec2] = els.filter((e) => e.tag === 'button');
await wait(50);
assert.ok(only.textContent === 'Download image' && sec2.hidden);

// T-033: in-app UA → panel only, no preparer, no export, no share/download buttons.
const IG = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Instagram 300.0';
const panelOf = async (clipboard) => {
  els.length = 0;
  exports = 0;
  buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: { clipboard }, ua: IG, href: 'https://x.test/?a=1', delay: 5 });
  await wait(30);
  const btns = els.filter((e) => e.tag === 'button');
  return { btns, status: els.find((e) => e.tag === 'p' && e.attrs.role === 'status'), input: els.find((e) => e.tag === 'input') };
};
let p = await panelOf({ writeText: async () => {} });
assert.deepEqual(p.btns.map((b) => b.kids[0]), ['Copy link'], 'only Copy link in the fallback panel');
assert.equal(exports, 0, 'no export in an in-app browser');
assert.ok(els.some((e) => e.kids.includes('Open in your browser')));
await p.btns[0].listeners.click();
assert.equal(p.status.textContent, 'Link copied');
p = await panelOf(undefined); // clipboard missing
await p.btns[0].listeners.click();
assert.equal(p.input.hidden, false);
assert.ok(p.input.selected && p.input.value === 'https://x.test/?a=1', 'URL shown read-only and selected');
p = await panelOf({ writeText: async () => { throw new Error('denied'); } });
await p.btns[0].listeners.click();
assert.equal(p.input.hidden, false);
assert.ok(p.status.textContent.length > 0, 'never fail silently');
assert.ok(buildInAppNotice({ ua: IG }) && !buildInAppNotice({ ua: 'Mozilla/5.0 Safari' }));

// Export error: alert card shows, primary becomes "Try again" and re-runs the export; a state change leaves no empty card.
els.length = 0;
let fail = true;
let runs = 0;
const flaky = async (...a) => { runs++; if (fail) throw new Error('boom'); return spy(...a); };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: flaky, nav, ua: 'Safari', delay: 5 });
const [pb] = els.filter((e) => e.tag === 'button');
const card = els.find((e) => e.attrs.role === 'alert');
await wait(50);
assert.ok(!card.hidden && card.textContent === 'boom');
assert.ok(pb.textContent === 'Try again' && !pb.disabled);
fail = false;
const before2 = runs;
pb.listeners.click();
await wait(50);
assert.ok(runs > before2, 'Try again must re-run the export');
assert.ok(card.hidden && card.textContent === '', 'no empty error card left');
assert.equal(pb.textContent, 'Share image');
// T-055: state change during a pending share, then a non-Abort rejection → no throw, message, no stale download.
els.length = 0;
let rejectShare;
const slowNav = { canShare: () => true, share: () => new Promise((_, rej) => { rejectShare = rej; }) };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: slowNav, ua: 'Safari', delay: 5 });
const [rp, rs] = els.filter((e) => e.tag === 'button');
const rmsg = els.find((e) => e.tag === 'p' && e.attrs.role === 'status');
await wait(50);
const pending = rp.listeners.click();
assert.ok(rp.disabled && rs.disabled, 'buttons disabled while share is pending');
state.set({ taglineIndex: 0 }); // prep drops its result
await wait(50); // rebuild finishes mid-share; buttons must stay disabled
assert.ok(rp.disabled && rs.disabled, 'onChange must not re-enable during a pending share');
state.set({ taglineIndex: 1 }); // result is null again at rejection time
rejectShare(new Error('NotAllowedError'));
await pending; // must not throw
assert.equal(rmsg.textContent, 'Preparing image… try again in a moment.');
assert.ok(!els.some((e) => e.tag === 'a' && e.clicked), 'no anchor click with the old URL');
await wait(50);
assert.ok(!rp.disabled && !rs.disabled, 'buttons enabled after the share settled');
console.log('export tests passed');
