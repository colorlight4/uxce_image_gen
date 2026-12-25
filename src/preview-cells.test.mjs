// Run: node src/preview-cells.test.mjs — previewCells: enabled formats only, format → phase → image order, one upload cell per format.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { previewCells } from './preview-cells.mjs';

const fake = (formats, phases = {}, images = []) => ({ formats, phases, images });
const fmt = (enabled) => ({ enabled });

// Empty input: no formats at all, and no enabled formats, yield no cells.
assert.deepEqual(previewCells(fake({})), []);
assert.deepEqual(previewCells(fake({ a: fmt(false), b: fmt(false) }, { pre: {} }, [{ id: 'x' }])), []);

// Disabled formats are skipped entirely (no cells, no upload cell).
{
  const cfg = fake({ on: fmt(true), off: fmt(false) }, { pre: {} }, [{ id: 'x' }]);
  const cells = previewCells(cfg);
  assert.equal(cells.some((c) => c.formatName === 'off'), false);
  assert.equal(cells.filter((c) => c.formatName === 'on').length, 1 * 1 + 1);
}

// Count = enabledFormats × phases × images + enabledFormats; plus exact order format → phase → image, upload last per format.
{
  const cfg = fake(
    { a: fmt(true), b: fmt(false), c: fmt(true) },
    { pre: {}, live: {} },
    [{ id: 'i1' }, { id: 'i2' }],
  );
  const cells = previewCells(cfg);
  assert.equal(cells.length, 2 * 2 * 2 + 2);
  assert.deepEqual(cells, [
    { formatName: 'a', phase: 'pre', imageId: 'i1' },
    { formatName: 'a', phase: 'pre', imageId: 'i2' },
    { formatName: 'a', phase: 'live', imageId: 'i1' },
    { formatName: 'a', phase: 'live', imageId: 'i2' },
    { formatName: 'a', phase: 'pre', imageId: null },
    { formatName: 'c', phase: 'pre', imageId: 'i1' },
    { formatName: 'c', phase: 'pre', imageId: 'i2' },
    { formatName: 'c', phase: 'live', imageId: 'i1' },
    { formatName: 'c', phase: 'live', imageId: 'i2' },
    { formatName: 'c', phase: 'pre', imageId: null },
  ]);
  // Deliberately wrong ordering (image-major) must not match the output.
  const wrong = [{ formatName: 'a', phase: 'pre', imageId: 'i1' }, { formatName: 'a', phase: 'live', imageId: 'i1' }];
  assert.notDeepEqual(cells.slice(0, 2), wrong);
}

// Formats with no phases or no images: only the upload cell per enabled format remains.
{
  const noImages = previewCells(fake({ a: fmt(true) }, { pre: {} }, []));
  assert.deepEqual(noImages, [{ formatName: 'a', phase: 'pre', imageId: null }]);
  const noPhases = previewCells(fake({ a: fmt(true) }, {}, [{ id: 'i1' }]));
  assert.deepEqual(noPhases, [{ formatName: 'a', phase: undefined, imageId: null }]);
}

// Boundary: a single enabled format with a single phase and single image gives 2 cells.
assert.equal(previewCells(fake({ a: fmt(true) }, { pre: {} }, [{ id: 'i1' }])).length, 2);

// Frozen 2027 config: it enables portrait only (square + story switched off, T-069).
{
  const config = JSON.parse(readFileSync(new URL('../config/fixtures/2027.json', import.meta.url)));
  const enabled = Object.entries(config.formats).filter(([, f]) => f.enabled).map(([n]) => n);
  assert.deepEqual(enabled, ['portrait']);
  const cells = previewCells(config);
  const phases = Object.keys(config.phases);
  const ids = config.images.map((i) => i.id);
  assert.equal(cells.length, enabled.length * phases.length * ids.length + enabled.length);
  assert.equal(cells.length, 10);
  assert.equal(cells.some((c) => c.formatName === 'landscape' || c.formatName === 'avatar'), false);
  // Per format: phase×image cells in phase-major order, then the upload cell.
  const expected = [];
  for (const formatName of enabled) {
    for (const phase of phases) for (const imageId of ids) expected.push({ formatName, phase, imageId });
    expected.push({ formatName, phase: phases[0], imageId: null });
  }
  assert.deepEqual(cells, expected);
  // Re-enabling story in the year config must widen the grid with no code change.
  const withStory = structuredClone(config);
  withStory.formats.story.enabled = true;
  assert.equal(previewCells(withStory).some((c) => c.formatName === 'story'), true);
}

console.log('preview-cells tests passed');
