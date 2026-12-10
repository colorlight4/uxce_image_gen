// Run: node src/share.test.mjs — pure share logic, no DOM.
import assert from 'node:assert/strict';
import { shareMode, shareOrDownload, createPreparer } from './share.mjs';

const file = { name: 'x.png' };
assert.equal(shareMode({ share() {}, canShare: () => true }, file), 'share');
assert.equal(shareMode({ share() {}, canShare: () => false }, file), 'download');
assert.equal(shareMode({ share() {} }, file), 'download'); // no canShare
assert.equal(shareMode({ canShare: () => true }, file), 'download'); // no share
assert.equal(shareMode({ share() {}, canShare: () => { throw new Error('x'); } }, file), 'download');
assert.equal(shareMode(undefined, file), 'download');

// AbortError → silent, no download
let downloads = 0;
let r = await shareOrDownload({ share: async () => { throw Object.assign(new Error('c'), { name: 'AbortError' }); } }, file, () => downloads++);
assert.deepEqual(r, { outcome: 'cancelled' });
assert.equal(downloads, 0);
// other error → download + message
r = await shareOrDownload({ share: async () => { throw new Error('boom'); } }, file, () => downloads++);
assert.equal(r.outcome, 'fallback');
assert.ok(r.message);
assert.equal(downloads, 1);
r = await shareOrDownload({ share: async () => {} }, file, () => downloads++);
assert.deepEqual(r, { outcome: 'shared' });
assert.equal(downloads, 1);

// Stale token: a slow older render finishing after a newer one never wins; URLs are freed.
const revoked = [];
const urls = { createObjectURL: (b) => `blob:${b.id}`, revokeObjectURL: (u) => revoked.push(u) };
const resolvers = [];
const timers = [];
const later = (fn, ms) => timers.push({ fn, ms });
const prep = createPreparer({ make: () => new Promise((res) => resolvers.push(res)), delay: 0, urls, later });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
prep.schedule();
await wait(5); // run #1 in flight
prep.schedule();
await wait(5); // run #2 in flight
resolvers[1]({ blob: { id: 'new' }, mimeType: 'image/png' });
await wait(5);
assert.equal(prep.get().url, 'blob:new');
resolvers[0]({ blob: { id: 'old' }, mimeType: 'image/png' }); // late, stale
await wait(5);
assert.equal(prep.get().url, 'blob:new', 'stale blob must not replace the current one');
assert.ok(!revoked.includes('blob:old') && revoked.length === 0);
prep.schedule(); // invalidates immediately and frees the previous URL
assert.equal(prep.get(), null);
assert.deepEqual(revoked, [], 'revoke must wait for the delay');
assert.equal(timers.length, 1);
assert.equal(timers[0].ms, 30_000);
timers[0].fn();
assert.deepEqual(revoked, ['blob:new']);
console.log('share tests passed');
