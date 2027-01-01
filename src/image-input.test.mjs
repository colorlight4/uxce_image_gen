// Run: node src/image-input.test.mjs
import assert from 'node:assert/strict';
import { fitEdge, loadUpload, decodeErrorMessage, HEIC_MESSAGE, GENERIC_MESSAGE } from './image-input.mjs';
assert.deepEqual(fitEdge(4032, 3024), { width: 4000, height: 3000 });
assert.deepEqual(fitEdge(3024, 4032), { width: 3000, height: 4000 });
assert.deepEqual(fitEdge(800, 600), { width: 800, height: 600 });

// decodeErrorMessage: HEIC by MIME type or extension, generic otherwise
assert.equal(decodeErrorMessage({ name: 'IMG_0001.HEIC', type: '' }), HEIC_MESSAGE);
assert.equal(decodeErrorMessage({ name: 'photo.heif', type: '' }), HEIC_MESSAGE);
assert.equal(decodeErrorMessage({ name: 'upload', type: 'image/heic' }), HEIC_MESSAGE);
assert.equal(decodeErrorMessage({ name: 'upload', type: 'image/heif' }), HEIC_MESSAGE);
assert.match(HEIC_MESSAGE, /HEIC/);
assert.match(HEIC_MESSAGE, /Use Safari, or choose a JPEG or PNG/);
assert.equal(decodeErrorMessage({ name: 'broken.jpg', type: 'image/jpeg' }), GENERIC_MESSAGE);
assert.equal(decodeErrorMessage({ name: 'broken.png', type: '' }), GENERIC_MESSAGE);
assert.equal(decodeErrorMessage({}), GENERIC_MESSAGE);
assert.match(GENERIC_MESSAGE, /JPEG or PNG/);

// loadUpload: a failed decode rejects with the HEIC message (stubbed createImageBitmap)
globalThis.createImageBitmap = async () => { throw new Error('decode failed'); };
await assert.rejects(loadUpload({ name: 'IMG_1.heic', type: 'image/heic' }), { message: HEIC_MESSAGE });
await assert.rejects(loadUpload({ name: 'x.jpg', type: 'image/jpeg' }), { message: GENERIC_MESSAGE });

// retry path: first bitmap closed when the canvas step fails (max 4000 -> 2000 retry, then throw)
let closes = 0;
globalThis.createImageBitmap = async (x) => (x instanceof Object && x.name ? { width: 5000, height: 100, close() { closes++; } } : Promise.reject(new Error('canvas')));
globalThis.document = { createElement: () => ({ getContext: () => ({ drawImage() {} }) }) };
await assert.rejects(loadUpload({ name: 'big.jpg', type: 'image/jpeg' }));
assert.equal(closes, 2, 'one close per failed attempt (4000px try + 2000px retry)');
console.log('image-input tests passed');
