// Run: node src/grid-crop.test.mjs
import assert from 'node:assert/strict';
import { gridCropRect, gridCropScale } from './grid-crop.mjs';

// Portrait 4:5 source: width is the limiting side, crop is trimmed left/right.
assert.deepEqual(gridCropRect(1080, 1350), { w: 1012.5, h: 1350, x: 33.75, y: 0 });

// Square source: height is the limiting side, crop is trimmed left/right.
assert.deepEqual(gridCropRect(1080, 1080), { w: 810, h: 1080, x: 135, y: 0 });

// Tall story source: width is kept, crop is trimmed top/bottom.
assert.deepEqual(gridCropRect(1080, 1920), { w: 1080, h: 1440, x: 0, y: 240 });

// Boundary: source already has exactly the target ratio, so nothing is trimmed.
assert.deepEqual(gridCropRect(900, 1200), { w: 900, h: 1200, x: 0, y: 0 });

console.log('grid-crop tests passed');

// T-058: 2·s format px × k (canvas/format) = 2 CSS px for any preview width and dpr
for (const cssW of [360, 540, 1080]) for (const dpr of [1, 2, 3]) {
  const canvasW = cssW * dpr, k = canvasW / 1080;
  const cssLine = (2 * gridCropScale(1080, cssW)) * k / (canvasW / cssW);
  assert.ok(Math.abs(cssLine - 2) < 1e-9, `${cssW}@${dpr}: ${cssLine}`);
}
assert.equal(gridCropScale(1080, 0), 1);
