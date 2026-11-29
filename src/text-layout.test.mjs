// Plain node test: node src/text-layout.test.mjs
import assert from 'node:assert/strict';
import { wrapText, fitText } from './text-layout.mjs';

// Fake measure: each character is half the font size wide.
const measure = (t, s) => t.length * s * 0.5;

const cases = [];
const test = (name, fn) => cases.push({ name, fn });

// ---- wrapText ----

test('wrapText: empty string gives no lines', () => {
  assert.deepEqual(wrapText('', 100, 10, measure), []);
  assert.deepEqual(wrapText('   \n\t ', 100, 10, measure), []);
});

test('wrapText: single word that fits stays on one line', () => {
  assert.deepEqual(wrapText('hello', 100, 10, measure), ['hello']);
});

test('wrapText: exact-width boundary keeps the line (only > maxWidth breaks)', () => {
  // 'aa bb' = 5 chars * 10 * 0.5 = 25px
  assert.deepEqual(wrapText('aa bb', 25, 10, measure), ['aa bb']);
  assert.deepEqual(wrapText('aa bb', 24.9, 10, measure), ['aa', 'bb']);
});

test('wrapText: multiple spaces, tabs and newlines collapse to single spaces', () => {
  assert.deepEqual(wrapText('a   b\n\nc\td', 1000, 10, measure), ['a b c d']);
  // 'a b' = 15px, so width 15 holds two words per line
  assert.deepEqual(wrapText('a   b\n\nc\td', 15, 10, measure), ['a b', 'c d']);
});

test('wrapText: over-wide single word sits on its own line and overflows', () => {
  // 'supercalifragilistic' = 20 chars = 100px at size 10, wider than 30px
  assert.deepEqual(
    wrapText('supercalifragilistic x', 30, 10, measure),
    ['supercalifragilistic', 'x'],
  );
  assert.deepEqual(
    wrapText('x supercalifragilistic', 30, 10, measure),
    ['x', 'supercalifragilistic'],
  );
});

test('wrapText: deliberately wrong input - a line break is not a word separator when measure says it fits', () => {
  // Sanity inverse: two words that do not fit together must not be joined.
  const lines = wrapText('aaaaaa bbbbbb', 40, 10, measure); // 6 chars = 30px each, 75px together
  assert.deepEqual(lines, ['aaaaaa', 'bbbbbb']);
});

// ---- fitText ----

test('fitText: fits at max size returns max', () => {
  const r = fitText('aa bb', { width: 1000, height: 1000 }, [40, 10], 1.2, measure);
  assert.equal(r.fontSize, 40);
  assert.deepEqual(r.lines, ['aa bb']);
  assert.equal(r.lineHeightPx, 48);
  assert.equal(r.fits, true);
});

test('fitText: width-limited shrink to an intermediate integer size', () => {
  // 'abcdefgh' = 8 chars = 4*size px; width 100 holds size <= 25
  const r = fitText('abcdefgh', { width: 100, height: 1000 }, [40, 10], 1, measure);
  assert.equal(r.fontSize, 25);
  assert.deepEqual(r.lines, ['abcdefgh']);
  assert.equal(r.lineHeightPx, 25);
  assert.equal(r.fits, true);
});

test('fitText: height-limited shrink (width alone would fit at 40)', () => {
  // width 60: at 40 each word is its own line (4 lines); height 100 allows floor(100/s) lines.
  // s=25: 'aa bb' = 62.5 > 60 so 4 lines, floor(100/25)=4 -> fits. s=26 -> floor(100/26)=3 fails.
  const box = { width: 60, height: 100 };
  const r = fitText('aa bb cc dd', box, [40, 10], 1, measure);
  assert.equal(r.fontSize, 25);
  assert.deepEqual(r.lines, ['aa', 'bb', 'cc', 'dd']);
  assert.equal(r.fits, true);
  // Control: with a tall box the same text fits at max size.
  const tall = fitText('aa bb cc dd', { width: 60, height: 1000 }, [40, 10], 1, measure);
  assert.equal(tall.fontSize, 40);
});

test('fitText: exactly fits at min returns min with fits:true', () => {
  // 'abcdefgh' at size 25 is exactly 100px wide
  const r = fitText('abcdefgh', { width: 100, height: 1000 }, [40, 25], 1, measure);
  assert.equal(r.fontSize, 25);
  assert.equal(r.fits, true);
  assert.deepEqual(r.lines, ['abcdefgh']);
});

test('fitText: nothing fits at min -> fits:false, lines cut to box line count, last ends with ellipsis', () => {
  // width 44, height 10, lh 1: maxLines = floor(10/s) = 1 for every s in [10, 40].
  // At s=10, wrap gives ['aa bb cc', 'dd ee ff'] (2 lines > 1). Last line trimmed to fit 44px.
  const box = { width: 44, height: 10 };
  const r = fitText('aa bb cc dd ee ff', box, [40, 10], 1, measure);
  assert.equal(r.fits, false);
  assert.equal(r.fontSize, 10);
  assert.equal(r.lines.length, 1);
  assert.ok(r.lines[0].endsWith('…'), `expected ellipsis, got ${JSON.stringify(r.lines)}`);
  assert.equal(r.lines[0], 'aa bb c…');
  for (const l of r.lines) assert.ok(measure(l, r.fontSize) <= box.width, `line too wide: ${l}`);
});

test('fitText: truncation keeps as many lines as the box holds and every line fits width', () => {
  // height 30 at size 10 holds 3 lines; text needs 4 lines at width 25 ('aa bb' = 25 ok, 'aa bb cc' does not).
  const box = { width: 25, height: 30 };
  const r = fitText('aa bb cc dd ee ff gg', box, [10, 10], 1, measure);
  assert.equal(r.fits, false);
  assert.equal(r.lines.length, 3);
  assert.ok(r.lines[2].endsWith('…'));
  for (const l of r.lines) assert.ok(measure(l, 10) <= box.width, `line too wide: ${l}`);
});

test('fitText: empty text -> no lines, fits:true, max size', () => {
  const r = fitText('', { width: 100, height: 100 }, [40, 10], 1.2, measure);
  assert.deepEqual(r.lines, []);
  assert.equal(r.fits, true);
  assert.equal(r.fontSize, 40);
});

test('fitText: max === min fits', () => {
  const r = fitText('aa bb', { width: 1000, height: 1000 }, [20, 20], 1, measure);
  assert.equal(r.fontSize, 20);
  assert.equal(r.fits, true);
});

test('fitText: max === min does not fit -> fits:false with ellipsis', () => {
  // at 20: 'aa bb cc' = 80px > 60, so 2 lines; height 20 allows 1 line.
  const r = fitText('aa bb cc', { width: 60, height: 20 }, [20, 20], 1, measure);
  assert.equal(r.fits, false);
  assert.equal(r.fontSize, 20);
  assert.deepEqual(r.lines, ['aa bb…']);
});

test('fitText: non-integer max is floored before searching', () => {
  const r = fitText('abcdefgh', { width: 100, height: 1000 }, [25.9, 10], 1, measure);
  assert.equal(r.fontSize, 25);
  assert.equal(r.fits, true);
});

test('fitText: wrong input - zero height still yields at least one line', () => {
  // maxLines is clamped to >= 1, so a zero-height box never returns an empty result for non-empty text.
  const ok = fitText('aa bb', { width: 1000, height: 0 }, [40, 10], 1, measure);
  assert.ok(ok.lines.length >= 1);
  assert.equal(ok.fits, true);
  const cut = fitText('aa bb cc dd ee ff', { width: 44, height: 0 }, [40, 10], 1, measure);
  assert.ok(cut.lines.length >= 1);
  assert.equal(cut.fits, false);
  assert.ok(cut.lines[0].endsWith('…'));
});

// ---- runner ----
let failed = 0;
for (const { name, fn } of cases) {
  try {
    fn();
    console.log(`ok   - ${name}`);
  } catch (err) {
    failed++;
    console.log(`FAIL - ${name}\n       ${err.message.split('\n').join('\n       ')}`);
  }
}
console.log(`\n${cases.length - failed}/${cases.length} passed`);
if (failed) process.exitCode = 1;
