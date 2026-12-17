// Light branding + legal (T-077): header logo and one-line footer, both driven by the optional `site` block.
import { h } from './dom.mjs';

const hostOf = (url) => { try { return new URL(url).host.replace(/^www\./, ''); } catch { return url; } };

// Footer items in order; a missing URL drops that item, no `site` block leaves only the owner.
export function footerItems(config) {
  const { homeUrl, legalNoticeUrl, privacyUrl } = config.site ?? {};
  return [
    { text: `A tool by ${config.event.name}` },
    homeUrl && { text: hostOf(homeUrl), href: homeUrl },
    legalNoticeUrl && { text: 'Legal notice', href: legalNoticeUrl },
    privacyUrl && { text: 'Privacy policy', href: privacyUrl },
  ].filter(Boolean);
}

export function buildHeader(config) {
  const img = h('img', { src: config.brand.logo, alt: config.event.name, height: 32 });
  const { homeUrl } = config.site ?? {};
  return h('header', { class: 'site-header' }, homeUrl ? h('a', { href: homeUrl, rel: 'noopener' }, img) : img);
}

export function buildFooter(config) {
  const kids = [];
  for (const it of footerItems(config)) {
    if (kids.length) kids.push(' · ');
    kids.push(it.href ? h('a', { href: it.href, rel: 'noopener' }, it.text) : it.text);
  }
  return h('footer', { class: 'site-footer' }, h('p', {}, ...kids));
}
