// Run: node src/site.test.mjs — footerItems (optional site block drops missing links) and hashtagText (share hashtags line).
import assert from 'node:assert/strict';
import { footerItems } from './ui/site.mjs';
import { hashtagText } from './ui/step-download.mjs';

const base = {
  event: { name: 'UXcamp Europe', hashtags: ['#uxce27', '#uxcampeurope'] },
  site: {
    homeUrl: 'https://www.uxcampeurope.org/',
    legalNoticeUrl: 'https://www.uxcampeurope.org/legal-notice',
    privacyUrl: 'https://www.uxcampeurope.org/privacy',
  },
};
const texts = (items) => items.map((it) => it.text);

// (a) All URLs: owner text has no link, the rest link to their URLs in order.
const all = footerItems(base);
assert.deepEqual(texts(all), ['A tool by UXcamp Europe', 'uxcampeurope.org', 'Legal notice', 'Privacy policy']);
assert.equal(all[0].href, undefined);
assert.equal(all[1].href, base.site.homeUrl);
assert.equal(all[2].href, base.site.legalNoticeUrl);
assert.equal(all[3].href, base.site.privacyUrl);

// (b) Without privacyUrl only the privacy item goes.
const noPrivacy = structuredClone(base);
delete noPrivacy.site.privacyUrl;
assert.deepEqual(texts(footerItems(noPrivacy)), ['A tool by UXcamp Europe', 'uxcampeurope.org', 'Legal notice']);

// (c) Without homeUrl only the host item goes.
const noHome = structuredClone(base);
delete noHome.site.homeUrl;
assert.deepEqual(texts(footerItems(noHome)), ['A tool by UXcamp Europe', 'Legal notice', 'Privacy policy']);

// (d) No site block at all leaves only the owner line.
const noSite = structuredClone(base);
delete noSite.site;
assert.deepEqual(footerItems(noSite), [{ text: 'A tool by UXcamp Europe' }]);

// Share hashtags are space-joined in config order.
assert.equal(hashtagText({ hashtags: ['#uxce27', '#uxcampeurope'] }), '#uxce27 #uxcampeurope');

console.log('site.test.mjs: all assertions passed');
