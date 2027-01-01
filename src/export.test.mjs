import { expandConfig } from './year.mjs';
// Run: node src/export.test.mjs — drives the real download click handler with minimal DOM/canvas stubs.
// Regression: handler once passed the state store (not state.get()) into export → "reading 'taglines'" error.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createState, initialState } from './state.mjs';

const config = expandConfig(JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url))));
const noopCtx = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k in t ? t[k] : () => {}), set: (t, k, v) => ((t[k] = v), true) });
const els = [];
class El {
  get content() { return { firstChild: new El("svg") }; } // icons.mjs builds SVG via <template>
  constructor(tag) { this.tag = tag; this.attrs = {}; this.listeners = {}; this.kids = []; this.textContent = ''; this.hidden = false; els.push(this); }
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
const mm = (fine) => (query) => ({ matches: fine && query === '(pointer: fine)' });
const labelOf = (btn) => btn.kids.find((k) => k?.attrs?.class === 'btn-label')?.textContent ?? btn.textContent;
const infoOf = (els2) => els2.find((e) => e.attrs.class === 'export-info')?.textContent ?? '';
const spinnerOf = (btn) => btn.kids.flatMap((k) => [k, ...(k?.kids ?? [])]).find((k) => k?.attrs?.class === 'btn-spinner'); // spinner sits in the icon box (T-091)

// Desktop (pointer fine) + canShare: primary "Download image", secondary "Share image".
let deskShared = 0;
const deskNav = { share: async () => { deskShared++; }, canShare: () => true };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: deskNav, delay: 5, matchMedia: mm(true) });
const btn = els.filter((e) => e.tag === 'button')[0];
const secondary = els.filter((e) => e.tag === 'button')[1];
const msg = els.find((e) => e.tag === 'p' && e.attrs.role === 'status');
assert.ok(spinnerOf(btn).hidden === false, 'spinner visible while preparing');
assert.equal(btn.attrs['aria-disabled'], 'true', 'aria-disabled while preparing');
assert.equal(labelOf(btn), 'Download image', 'primary label is meaningful from the start, never "Preparing image…"');
await wait(50);
assert.ok(spinnerOf(btn).hidden, 'spinner hidden once ready');
assert.equal(btn.attrs['aria-disabled'], 'false');
assert.equal(labelOf(btn), 'Download image', 'desktop primary is Download');
assert.equal(secondary.textContent, 'Share image', 'desktop secondary is Share');
assert.ok(!secondary.hidden, 'secondary visible when canShare');
assert.equal(infoOf(els), 'Fits Instagram and LinkedIn. JPG, 1080 × 1350 pixels.', 'info line shows format + type');
const before = exports;
assert.ok(before >= 1);
await btn.listeners.click();
assert.equal(exports, before, 'tap path must not call exportBlob');
assert.match(msg.textContent, /^Saved. Post it with \#uxce27/, 'download result message');
// state change → stale at once; label must NOT change while preparing (R4)
const labelBefore = labelOf(btn);
state.set({ taglineIndex: 1 });
assert.equal(labelOf(btn), labelBefore, 'primary label stays stable across a state change');
assert.equal(btn.attrs['aria-disabled'], 'true', 'aria-disabled again while re-preparing');
assert.equal(spinnerOf(btn).hidden, false, 'spinner back while re-preparing');
await wait(50);
assert.equal(btn.attrs['aria-disabled'], 'false');
const anchorsClicked = () => els.filter((e) => e.tag === 'a' && e.clicked).length;
const dlBefore = anchorsClicked();
await secondary.listeners.click();
assert.equal(deskShared, 1, 'desktop "Share image" calls share() (T-086)');
assert.equal(anchorsClicked(), dlBefore, 'desktop "Share image" does not download');
assert.match(msg.textContent, /^Done. Post it with \#uxce27/, 'successful desktop share shows the done line');
assert.equal(btn.disabled, false, 'both buttons are enabled again after the share');
// no announce() channel: only the status paragraph carries the result
assert.ok(!/error-card/.test(msg.className), `export failed: ${msg.textContent}`);

// Touch device (coarse pointer) + canShare: primary "Save or share", secondary "Download image".
els.length = 0;
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: { share: async () => {}, canShare: () => true }, delay: 5, matchMedia: mm(false) });
const [tP, tS] = els.filter((e) => e.tag === 'button');
const tMsg = els.find((e) => e.tag === 'p' && e.attrs.role === 'status');
await wait(50);
assert.equal(labelOf(tP), 'Save or share', 'touch primary opens the share sheet');
assert.equal(tS.textContent, 'Download image', 'touch secondary is Download');
assert.ok(!tS.hidden);
let shared = 0;
let sharedName = '';
const touchNav = { share: async (data) => { shared++; sharedName = data.files[0].name; }, canShare: () => true };
els.length = 0;
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: touchNav, delay: 5, matchMedia: mm(false) });
const [sP, sS] = els.filter((e) => e.tag === 'button');
await wait(50);
await sP.listeners.click();
assert.equal(shared, 1, 'touch primary calls share()');
assert.equal(sharedName, 'uxcamp-europe-share-image.jpg', 'shared file is named uxcamp-europe-share-image.jpg');
assert.equal(sMsg0(els).textContent, 'Done. Post it with #uxce27', 'successful share shows the saved line (T-073)');
function sMsg0(list) { return list.find((e) => e.tag === 'p' && e.attrs.role === 'status'); }
await sS.listeners.click();
assert.match(sMsg0(els).textContent, /^Saved. Post it with \#uxce27/, 'touch secondary downloads');

// Desktop share cancelled by the user: silent, nothing downloaded, buttons usable again (T-086).
els.length = 0;
const abortNav = { share: async () => { throw Object.assign(new Error('cancelled'), { name: 'AbortError' }); }, canShare: () => true };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: abortNav, delay: 5, matchMedia: mm(true) });
const [aP, aS] = els.filter((e) => e.tag === 'button');
await wait(50);
await aS.listeners.click();
assert.ok(!els.some((e) => e.tag === 'a' && e.clicked), 'cancelled share downloads nothing');
assert.equal(sMsg0(els).textContent, '', 'cancelled share shows no message');
assert.equal(aS.disabled, false);

// Touch + canShare false (e.g. in-app browser without share of files): single Download primary.
els.length = 0;
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: {}, delay: 5, matchMedia: mm(false) });
const [dP, dS] = els.filter((e) => e.tag === 'button');
await wait(50);
assert.equal(labelOf(dP), 'Download image');
assert.ok(dS.hidden, 'no secondary without share capability');

// Desktop + canShare false: same single Download primary.
els.length = 0;
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: {}, delay: 5, matchMedia: mm(true) });
const [wP, wS] = els.filter((e) => e.tag === 'button');
await wait(50);
assert.equal(labelOf(wP), 'Download image');
assert.ok(wS.hidden);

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
assert.ok(els.some((e) => e.kids.includes('Open this page in your browser')));
await p.btns[0].listeners.click();
assert.equal(p.status.textContent, 'Link copied. Paste it into your browser.');
p = await panelOf(undefined); // clipboard missing
await p.btns[0].listeners.click();
assert.equal(p.input.hidden, false);
assert.ok(p.input.selected && p.input.value === 'https://x.test/?a=1', 'URL shown read-only and selected');
p = await panelOf({ writeText: async () => { throw new Error('denied'); } });
await p.btns[0].listeners.click();
assert.equal(p.input.hidden, false);
assert.ok(p.status.textContent.length > 0, 'never fail silently');
assert.ok(buildInAppNotice({ ua: IG }) && !buildInAppNotice({ ua: 'Mozilla/5.0 Safari' }));
assert.equal(buildInAppNotice({ ua: IG }).kids[0], "You can’t save images inside this app. ", 'in-app notice wording');

// Export error: alert card shows, primary becomes "Try again" and re-runs the export; a state change leaves no empty card.
els.length = 0;
let fail = true;
let runs = 0;
const flaky = async (...a) => { runs++; if (fail) throw new Error('boom'); return spy(...a); };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: flaky, nav: { share: async () => {}, canShare: () => true }, ua: 'Safari', delay: 5, matchMedia: mm(true) });
const pb = els.filter((e) => e.tag === 'button')[0];
const card = els.find((e) => e.attrs.role === 'alert');
await wait(50);
assert.ok(!card.hidden && card.textContent === 'boom');
assert.equal(labelOf(pb), 'Try again');
assert.equal(pb.attrs['aria-disabled'], 'false', 'Try again is enabled');
fail = false;
const before2 = runs;
pb.listeners.click();
await wait(50);
assert.ok(runs > before2, 'Try again must re-run the export');
assert.ok(card.hidden && card.textContent === '', 'no empty error card left');
assert.equal(labelOf(pb), 'Download image');

// T-055: state change during a pending share, then a non-Abort rejection → no throw, message, no stale download.
els.length = 0;
let rejectShare;
const slowNav = { canShare: () => true, share: () => new Promise((_, rej) => { rejectShare = rej; }) };
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: slowNav, ua: 'Safari', delay: 5, matchMedia: mm(false) });
const rp = els.filter((e) => e.tag === 'button')[0];
const rs = els.filter((e) => e.tag === 'button')[1];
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
assert.equal(rmsg.textContent, 'Your image is almost ready. Try again in a moment.');
assert.ok(!els.some((e) => e.tag === 'a' && e.clicked), 'no anchor click with the old URL');
await wait(50);
assert.ok(!rp.disabled && !rs.disabled, 'buttons enabled after the share settled');

// Touch share during prep: no await before share() — the tap shows the "try again" message instead.
els.length = 0;
buildDownloadStep(config, state, Promise.resolve({ ok: true }), { exportBlob: spy, nav: { share: async () => {}, canShare: () => true }, delay: 40, matchMedia: mm(false) });
const [pp, ps] = els.filter((e) => e.tag === 'button');
const pmsg = els.find((e) => e.tag === 'p' && e.attrs.role === 'status');
pp.listeners.click(); // blob not ready yet
assert.equal(shared, 1, 'no share() while preparing (activation must not be burned)');
assert.equal(pmsg.textContent, 'Your image is almost ready. Try again in a moment.');
await wait(100);
assert.equal(pp.attrs['aria-disabled'], 'false', 'ready again after the debounce');
console.log('export tests passed');
