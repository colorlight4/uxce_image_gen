// Run: node src/theme.test.mjs — contrastRatio (WCAG, symmetric) and onAccent (white or ink on the year colour).
import assert from 'node:assert/strict';
import { contrastRatio, onAccent, applyLayout } from './theme.mjs';

// Black on white is the WCAG maximum, 21:1, and the ratio does not depend on argument order.
assert.ok(Math.abs(contrastRatio('#000000', '#ffffff') - 21) < 0.01);
assert.equal(contrastRatio('#000000', '#ffffff'), contrastRatio('#ffffff', '#000000'));

// onAccent: white on the accent unless white is below 2:1 there (then ink). Yellow #F2C230 is the only one of these below 2:1.
for (const accent of ['#A7AB4F', '#2F5DA8', '#E4572E']) assert.equal(onAccent(accent, '#141414'), '#ffffff');
assert.equal(onAccent('#F2C230', '#141414'), '#141414');

// applyLayout: class sticky-preview only for exactly true.
const root = () => { const s = new Set(); return { s, classList: { toggle: (n, on) => (on ? s.add(n) : s.delete(n)) } }; };
for (const [features, want] of [[{ stickyPreview: true }, true], [{ stickyPreview: false }, false], [{}, false], [undefined, false], [{ stickyPreview: 'true' }, false]]) {
  const r = root(); applyLayout({ features }, r); assert.equal(r.s.has('sticky-preview'), want);
}

console.log('theme.test.mjs: all assertions passed');
