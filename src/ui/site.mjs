// Light branding + legal (T-077): header logo and one-line footer, both driven by the optional `site` block.
import { h } from './dom.mjs';

const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; } };

// "Version 27.52" for bug reports (T-114); boot.mjs sets it from build-id.json. Empty on a local server.
export const versionText = () => {
  const version = document.documentElement?.dataset?.version;
  return version ? `Version ${version}` : '';
};

// Footer items in order; a missing URL drops that item, no `site` block leaves only the owner.
export function footerItems(config) {
  const { homeUrl, legalNoticeUrl, privacyUrl } = config.site ?? {};
  return [
    { text: `A tool by ${config.event.name}` },
    homeUrl && { text: hostOf(homeUrl), href: homeUrl },
    legalNoticeUrl && { text: 'Legal notice', href: legalNoticeUrl },
    privacyUrl && { text: 'Privacy policy', href: privacyUrl },
    versionText() && { text: versionText() },
  ].filter(Boolean);
}

// The logo is a CSS mask filled with currentColor (keeps the page's ink colour). The hidden <img> only gives
// the box its size; the accessible name sits on the link (or the span), because a hidden img is not announced.
export function buildHeader(config) {
  const img = h('img', { src: config.brand.logo, alt: '', height: 32 });
  const logo = h('span', { class: 'site-logo' }, img);
  logo.style.setProperty('--logo-url', `url("${new URL(config.brand.logo, document.baseURI).href}")`); // absolute: a url() in a custom property resolves against the stylesheet; CSSOM, so style-src 'self' stays untouched
  const { homeUrl } = config.site ?? {};
  if (homeUrl) logo.setAttribute('aria-hidden', 'true');
  else { logo.setAttribute('role', 'img'); logo.setAttribute('aria-label', config.event.name); }
  return h('header', { class: 'site-header' }, homeUrl ? h('a', { href: homeUrl, rel: 'noopener', 'aria-label': config.event.name }, logo) : logo, h('span', { class: 'header-meta', 'aria-hidden': 'true' }, 'Make your\nshare image'));
}

export function buildFooter(config) {
  const kids = [];
  for (const it of footerItems(config)) {
    kids.push(it.href ? h('a', { href: it.href, rel: 'noopener' }, it.text) : h('span', {}, it.text));
  }
  return h('footer', { class: 'site-footer' }, h('p', {}, ...kids));
}
