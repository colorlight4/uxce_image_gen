// Run: node src/site.test.mjs — footerItems (optional site block drops missing links), buildHeader (last child is the decorative "Make your share image" tagline, no date line) and hashtagText (share hashtags line).
import assert from 'node:assert/strict';
import { footerItems, buildHeader } from './ui/site.mjs';
import { hashtagText } from './ui/step-download.mjs';

class El {
  constructor(tag) { this.tag = tag; this.attrs = {}; this.kids = []; this.textContent = ''; this.style = { setProperty() {} }; }
  setAttribute(k, v) { this.attrs[k] = v; }
  append(...k) { this.kids.push(...k); this.textContent = k.filter((x) => typeof x === 'string').join(''); }
}
globalThis.document = { createElement: (t) => new El(t), baseURI: 'https://example.test/' };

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

// (d2) T-114: with a version it is the last item, plain text; without one (above) it is left out.
document.documentElement = { dataset: { version: '27.52-dev' } };
assert.deepEqual(footerItems(base).at(-1), { text: 'Version 27.52-dev' });
assert.equal(footerItems(base).length, all.length + 1);
delete document.documentElement;

// Share hashtags are space-joined in config order.
assert.equal(hashtagText({ hashtags: ['#uxce27', '#uxcampeurope'] }), '#uxce27 #uxcampeurope');

// (e) Header ends with the decorative "Make your share image" line (never the date line), with a homeUrl link and without a site block.
const headerCfg = { ...base, event: { ...base.event, dateLine: 'May 15–16, 2027 · Berlin' }, brand: { logo: 'assets/2027/logo.png' } };
const lastOf = (header) => header.kids[header.kids.length - 1];
const withSite = buildHeader(headerCfg);
assert.equal(lastOf(withSite).attrs.class, 'header-meta');
assert.equal(lastOf(withSite).textContent, 'Make your\nshare image');
assert.equal(lastOf(withSite).attrs['aria-hidden'], 'true');
const bareCfg = structuredClone(headerCfg);
delete bareCfg.site;
const bare = buildHeader(bareCfg);
assert.equal(lastOf(bare).attrs.class, 'header-meta');
assert.equal(lastOf(bare).textContent, 'Make your\nshare image');
assert.equal(lastOf(bare).attrs['aria-hidden'], 'true');

console.log('site.test.mjs: all assertions passed');
