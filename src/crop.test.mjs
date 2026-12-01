// Run: node src/crop.test.mjs
import assert from 'node:assert/strict';
import { layout, clampCrop, panBy, zoomTo } from './crop.mjs';

const box = { width: 100, height: 100 }, c0 = { scale: 1, x: 0, y: 0 };
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);

// cover: landscape 200x100 → height fits, width overflows, centred
let l = layout(200, 100, box, c0);
assert.deepEqual([l.w, l.h, l.x, l.y], [200, 100, -50, 0]);
// portrait 100x200
l = layout(100, 200, box, c0);
assert.deepEqual([l.w, l.h, l.x, l.y], [100, 200, 0, -50]);

// pan clamps: landscape can move ±50 in x, 0 in y
assert.deepEqual(panBy(200, 100, box, c0, 999, 999), { scale: 1, x: 50, y: 0 });
assert.deepEqual(panBy(200, 100, box, c0, -999, 5), { scale: 1, x: -50, y: 0 });
// scale clamps to [1, 4]
assert.equal(clampCrop(100, 100, box, { scale: 0.2, x: 0, y: 0 }).scale, 1);
assert.equal(clampCrop(100, 100, box, { scale: 9, x: 0, y: 0 }).scale, 4);
// zoom about the centre keeps pan; zoom about a corner point keeps that point fixed
let z = zoomTo(100, 100, box, c0, 2);
assert.deepEqual(z, { scale: 2, x: 0, y: 0 });
z = zoomTo(100, 100, box, c0, 2, 50, 50);
assert.deepEqual(z, { scale: 2, x: -50, y: -50 }); // clamped at limit, still covers
// zooming out re-clamps pan
z = zoomTo(100, 100, box, { scale: 2, x: 50, y: 50 }, 1);
assert.deepEqual(z, { scale: 1, x: 0, y: 0 });
// image always covers box
for (const c of [{ scale: 1.5, x: 1e3, y: -1e3 }, { scale: 3, x: -7, y: 12 }]) {
  const k = clampCrop(300, 120, box, c), m = layout(300, 120, box, k);
  assert.ok(m.x <= 1e-9 && m.y <= 1e-9 && m.x + m.w >= 100 - 1e-9 && m.y + m.h >= 100 - 1e-9);
}
near(layout(300, 120, box, { scale: 2, x: 0, y: 0 }).h, 200);
console.log('crop tests passed');
