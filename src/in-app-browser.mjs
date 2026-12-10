// Detects Instagram, Facebook and LinkedIn in-app browsers from a User-Agent string. Pure, no globals.
const APPS = [
  ['instagram', /Instagram/],
  ['facebook', /FBAN|FBAV/],
  ['linkedin', /LinkedInApp/],
];

export function detectInAppBrowser(ua) {
  if (typeof ua === 'string') {
    for (const [app, re] of APPS) if (re.test(ua)) return { inApp: true, app };
  }
  return { inApp: false, app: null };
}
