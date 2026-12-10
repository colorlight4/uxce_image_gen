// Step 3: share (where the browser can share files) or download, from a pre-generated blob.
// The tap handlers never render: that would burn the user activation iOS needs for share().
import { h } from './dom.mjs';
import { exportBlob as realExport } from '../export.mjs';
import { createPreparer, shareMode, shareOrDownload } from '../share.mjs';
import { buildLook, buildCaptionBlock } from './step-extras.mjs';
import { detectInAppBrowser } from '../in-app-browser.mjs';

const HINTS = {
  instagram: 'Tap the ••• menu at the top right, then choose "Open in external browser".',
  linkedin: 'Tap the ••• menu at the top right, then choose "Open in browser".',
  facebook: 'Tap the ••• menu at the top right, then choose "Open in browser".',
};
const userAgent = (deps = {}) => deps.ua ?? (deps.nav ?? globalThis.navigator)?.userAgent;

// One-line notice at the top of the steps for in-app users, so nobody builds a picture and gets stuck.
export function buildInAppNotice(deps = {}) {
  if (!detectInAppBrowser(userAgent(deps)).inApp) return null;
  return h('p', { class: 'notice', role: 'status' }, "This in-app browser can't save your sharepic. ", h('a', { href: '#open-in-browser' }, 'Open this page in your browser first.'));
}

// Fallback panel: no share/download buttons, no export. Copy link, or show the URL to copy by hand.
function buildFallbackPanel(app, deps) {
  const { nav = globalThis.navigator, href = globalThis.location?.href } = deps;
  const status = h('p', { class: 'export-msg', role: 'status' });
  const urlBox = h('input', { type: 'text', readonly: true, class: 'url-box', 'aria-label': 'Page link' });
  urlBox.value = href;
  urlBox.hidden = true;
  const copy = h('button', { type: 'button', class: 'btn' }, 'Copy link');
  copy.addEventListener('click', async () => {
    try {
      await nav.clipboard.writeText(href); // throws if clipboard is missing or rejected
      urlBox.hidden = true;
      status.textContent = 'Link copied';
    } catch {
      urlBox.hidden = false;
      urlBox.focus();
      urlBox.select();
      status.textContent = 'Could not copy. Select the link below and copy it by hand.';
    }
  });
  return h('div', { class: 'step' }, h('h2', { class: 'step-title', id: 'open-in-browser' }, 'Open in your browser'),
    h('p', {}, "This in-app browser can't save images."), h('p', {}, HINTS[app]), copy, urlBox, status);
}

// deps are injectable for tests: { exportBlob, nav, delay, ua, href, later }
export function buildDownloadStep(config, state, fontsReady, deps = {}) {
  const { exportBlob = realExport, nav = globalThis.navigator, delay, later } = deps;
  const { inApp, app } = detectInAppBrowser(userAgent(deps));
  if (inApp) return buildFallbackPanel(app, deps);
  const primary = h('button', { type: 'button', class: 'btn' }, 'Preparing image…');
  primary.disabled = true;
  const secondary = h('button', { type: 'button', class: 'btn btn-secondary' }, 'Download instead');
  secondary.hidden = true;
  // One announcement channel only (T-052c). Results: status paragraph. Errors: separate alert card, hidden when empty.
  const msg = h('p', { class: 'export-msg', role: 'status' });
  const errCard = h('p', { class: 'error-card', role: 'alert' });
  errCard.hidden = true;
  const setMsg = (text) => { msg.textContent = text; };
  const setErr = (text) => { errCard.textContent = text; errCard.hidden = !text; };
  let busy = false; // a share is pending: onChange must not re-enable the buttons
  let retry = false; // primary acts as "Try again" after an export error

  const prep = createPreparer({
    make: async () => {
      await fontsReady; // never rejects; don't draw with the fallback font while the real one loads
      return exportBlob(config, state.get());
    },
    delay,
    later,
    onChange() {
      const r = prep.get();
      const err = prep.getError();
      setMsg('');
      setErr('');
      retry = false;
      secondary.hidden = true;
      primary.disabled = true;
      primary.textContent = 'Preparing image…';
      if (err) {
        setErr(err.message);
        retry = true;
        primary.textContent = 'Try again';
        primary.disabled = busy;
      } else if (r) {
        r.file = new File([r.blob], `uxcamp-europe-sharepic.${r.mimeType === 'image/png' ? 'png' : 'jpg'}`, { type: r.mimeType });
        const share = shareMode(nav, r.file) === 'share';
        primary.textContent = share ? 'Share image' : 'Download image';
        secondary.hidden = !share;
        primary.disabled = busy;
      }
    },
  });

  // Re-reads prep.get(): a state change during a pending share drops the result. Returns false if there is none.
  const download = () => {
    const r = prep.get();
    if (!r) { setMsg('Preparing image… try again in a moment.'); return false; }
    h('a', { href: r.url, download: r.file.name }).click();
    return true;
  };
  primary.addEventListener('click', async () => {
    if (retry) return prep.schedule();
    const r = prep.get();
    if (!r) return;
    if (shareMode(nav, r.file) !== 'share') {
      download();
      setMsg(`Done (${Math.round(r.blob.size / 1024)} KB). Check your downloads.`);
      return;
    }
    busy = true;
    primary.disabled = secondary.disabled = true;
    let downloaded = true;
    try {
      const res = await shareOrDownload(nav, r.file, () => { downloaded = download(); });
      if (res.message && downloaded) setMsg(res.message); // else keep the "Preparing…" message
    } finally {
      busy = false;
      primary.disabled = !prep.get() && !retry;
      secondary.disabled = false;
    }
  });
  secondary.addEventListener('click', () => {
    const r = prep.get();
    if (!r) return;
    download();
    setMsg(`Done (${Math.round(r.blob.size / 1024)} KB). Check your downloads.`);
  });

  state.subscribe(prep.schedule);
  fontsReady.then(prep.schedule);
  prep.schedule();
  return h('div', { class: 'step' }, h('h2', { class: 'step-title' }, '3. Share or download'), buildLook(config, state), buildCaptionBlock(config, state), primary, secondary, msg, errCard);
}
