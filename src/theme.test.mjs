// Run: node src/theme.test.mjs — contrastRatio (WCAG, symmetric) and pickOnAccent (ink vs white on the 2027 accent).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { contrastRatio, pickOnAccent, onAccent } from './theme.mjs';

// Black on white is the WCAG maximum, 21:1, and the ratio does not depend on argument order.
assert.ok(Math.abs(contrastRatio('#000000', '#ffffff') - 21) < 0.01);
assert.equal(contrastRatio('#000000', '#ffffff'), contrastRatio('#ffffff', '#000000'));

// Ink (~5.5) beats white (~3.3) on the orange accent; a dark blue accent flips to white.
assert.equal(pickOnAccent('#FF4D2E', '#141414'), '#141414');
assert.equal(pickOnAccent('#003366', '#141414'), '#ffffff');

// The real 2027 pairing must reach WCAG AA for normal text.
const { brand } = JSON.parse(readFileSync(new URL('../config/2027.json', import.meta.url), 'utf8'));
const on = pickOnAccent(brand.colors.accent, brand.colors.ink);
assert.ok(contrastRatio(on, brand.colors.accent) >= 4.5);

// onAccent: white on the accent unless white is below 2:1 there (then ink). Yellow #F2C230 is the only one of these below 2:1.
for (const accent of ['#A7AB4F', '#2F5DA8', '#E4572E']) assert.equal(onAccent(accent, '#141414'), '#ffffff');
assert.equal(onAccent('#F2C230', '#141414'), '#141414');

console.log('theme.test.mjs: all assertions passed');
