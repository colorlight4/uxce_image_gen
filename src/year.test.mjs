// Run: node src/year.test.mjs — expandConfig fills year, dateLine, hashtags and phase.auto from the dates; explicit values win.
import assert from 'node:assert/strict';
import { expandConfig } from './year.mjs';

const cfg = (dates = {}, event = {}, phase = { mode: 'auto' }) => ({
  event: {
    name: 'X',
    url: 'x.org',
    place: 'Berlin',
    hashtag: '#uxce{yy}',
    hashtags: ['#uxce{yy}', '#uxcampeurope'],
    ...dates,
    ...event,
  },
  phase,
});

// 2027, same month: en dash without spaces; live starts the evening before at 17:00 Berlin (CEST).
{
  const out = expandConfig(cfg({ startDate: '2027-05-15', endDate: '2027-05-16' }));
  assert.equal(out.event.year, 2027);
  assert.equal(out.event.dateLine, 'May 15–16, 2027, Berlin');
  assert.equal(out.event.hashtag, '#uxce27');
  assert.deepEqual(out.event.hashtags, ['#uxce27', '#uxcampeurope']);
  assert.deepEqual(out.phase.auto, { liveStart: '2027-05-14T17:00:00+02:00', postStart: '2027-05-16T17:00:00+02:00' });
}

// Two months: spaces around the en dash.
{
  const out = expandConfig(cfg({ startDate: '2027-05-31', endDate: '2027-06-01' }));
  assert.equal(out.event.dateLine, 'May 31 – June 1, 2027, Berlin');
  assert.equal(out.phase.auto.liveStart, '2027-05-30T17:00:00+02:00');
}

// One day: no range.
{
  const out = expandConfig(cfg({ startDate: '2027-05-15', endDate: '2027-05-15' }));
  assert.equal(out.event.dateLine, 'May 15, 2027, Berlin');
}

// Winter (CET, +01:00).
{
  const out = expandConfig(cfg({ startDate: '2028-11-04', endDate: '2028-11-05' }));
  assert.equal(out.phase.auto.liveStart, '2028-11-03T17:00:00+01:00');
  assert.equal(out.phase.auto.postStart, '2028-11-05T17:00:00+01:00');
  assert.equal(out.event.hashtag, '#uxce28');
}

// Explicit values win; {yy} follows the explicit year.
{
  const input = cfg(
    { startDate: '2027-05-15', endDate: '2027-05-16' },
    { year: 2030, dateLine: 'Custom line' },
    { mode: 'auto', auto: { liveStart: 'A', postStart: 'B' } },
  );
  const out = expandConfig(input);
  assert.equal(out.event.year, 2030);
  assert.equal(out.event.dateLine, 'Custom line');
  assert.deepEqual(out.phase.auto, { liveStart: 'A', postStart: 'B' });
  assert.equal(out.event.hashtag, '#uxce30');
}

// Pure: the input config is not mutated.
{
  const input = cfg({ startDate: '2027-05-15', endDate: '2027-05-16' });
  const before = JSON.parse(JSON.stringify(input));
  expandConfig(input);
  assert.deepEqual(input, before);
}

// No dates: only {yy} is replaced from event.year; no dateLine and no phase.auto invented.
{
  const input = cfg({}, { year: 2026 });
  const before = JSON.parse(JSON.stringify(input));
  const out = expandConfig(input);
  assert.equal(out.event.hashtag, '#uxce26');
  assert.deepEqual(out.event.hashtags, ['#uxce26', '#uxcampeurope']);
  assert.equal('dateLine' in out.event, false);
  assert.equal('auto' in out.phase, false);
  assert.deepEqual(out.phase, before.phase);
}

console.log('year.test.mjs: all assertions passed');
