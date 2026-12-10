// Run: node src/caption.test.mjs
import assert from 'node:assert/strict';
import { fillCaption } from './caption.mjs';

// every placeholder in one template
{
  const tpl = '{tagline} | {eventName} {eventYear} | {eventDateLine} | {hashtags} | {url}';
  const out = fillCaption(tpl, {
    tagline: 'Hello',
    eventName: 'UXcamp Europe',
    eventYear: 2027,
    eventDateLine: '1-2 May 2027, Berlin',
    hashtags: '#uxce #uxcamp',
    url: 'https://example.org',
  });
  assert.equal(out, 'Hello | UXcamp Europe 2027 | 1-2 May 2027, Berlin | #uxce #uxcamp | https://example.org');
}

// unknown placeholder stays as written; known ones next to it are still replaced
assert.equal(fillCaption('a {foo} b {tagline}', { tagline: 'T' }), 'a {foo} b T');

// hashtags passed pre-joined: several tags appear verbatim, space-joined, each '#' once
assert.equal(fillCaption('x {hashtags} y', { hashtags: '#a #b #c' }), 'x #a #b #c y');
assert.equal(fillCaption('{hashtags}', { hashtags: '#a #b #c' }).match(/#/g).length, 3);

// empty tagline is replaced with '', not left as {tagline}
assert.equal(fillCaption('[{tagline}]', { tagline: '' }), '[]');

// empty template and template without placeholders
assert.equal(fillCaption('', { tagline: 'T' }), '');
assert.equal(fillCaption('plain text', { tagline: 'T' }), 'plain text');

// wrong input: placeholder keys are case-sensitive, so {Tagline} is not filled
assert.equal(fillCaption('{Tagline}', { tagline: 'T' }), '{Tagline}');

console.log('caption tests passed');
