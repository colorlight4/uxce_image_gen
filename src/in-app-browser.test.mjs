// Run: node src/in-app-browser.test.mjs
import assert from 'node:assert/strict';
import { detectInAppBrowser } from './in-app-browser.mjs';

const IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)';
const ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-S911B Build/UP1A.231005.007; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/124.0.6367.82 Mobile Safari/537.36';

const IG = { inApp: true, app: 'instagram' };
const FB = { inApp: true, app: 'facebook' };
const LI = { inApp: true, app: 'linkedin' };
const NONE = { inApp: false, app: null };

// Instagram
assert.deepEqual(detectInAppBrowser(`${IOS} Mobile/15E148 Instagram 312.0.0.31.109 (iPhone15,2; iOS 17_4; de_DE; de; scale=3.00; 1179x2556; 547821234)`), IG);
assert.deepEqual(detectInAppBrowser(`${ANDROID} Instagram 312.0.0.31.109 Android (34/14; 420dpi; 1080x2340; samsung; SM-S911B; dm3q; qcom; de_DE; 547821234)`), IG);

// Facebook (iOS uses FBAN/FBAV tokens, Android uses FBAV inside FB_IAB)
assert.deepEqual(detectInAppBrowser(`${IOS} Mobile/15E148 [FBAN/FBIOS;FBAV/450.0.0.42.105;FBBV/580000000;FBDV/iPhone15,2;FBMD/iPhone;FBSN/iOS;FBSV/17.4;FBSS/3;FBID/phone;FBLC/de_DE;FBOP/5;FBCR/]`), FB);
assert.deepEqual(detectInAppBrowser(`${ANDROID} [FB_IAB/Orca-Android;FBAV/450.0.0.42.105;]`), FB);

// LinkedIn
assert.deepEqual(detectInAppBrowser(`${IOS} Mobile/15E148 LinkedInApp`), LI);
assert.deepEqual(detectInAppBrowser(`${ANDROID} LinkedInApp`), LI);

// Negatives: iOS Safari, Chrome Android, desktop Firefox
assert.deepEqual(detectInAppBrowser('Mozilla/5.0 (iPhone; CPU iPhone OS 17_4 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.4 Mobile/15E148 Safari/604.1'), NONE);
assert.deepEqual(detectInAppBrowser('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.6367.82 Mobile Safari/537.36'), NONE);
assert.deepEqual(detectInAppBrowser('Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:126.0) Gecko/20100101 Firefox/126.0'), NONE);

// Non-string input is not in-app
for (const bad of [undefined, null, 42, {}, ['Instagram']]) {
  assert.deepEqual(detectInAppBrowser(bad), NONE);
}

console.log('in-app-browser tests passed');
