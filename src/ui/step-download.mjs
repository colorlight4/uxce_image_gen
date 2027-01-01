// Step 3: share (where the browser can share files) or download, from a pre-generated blob.
// The tap handlers never render: that would burn the user activation iOS needs for share().
// T-070: one full-width primary + one small secondary, split by device. Desktop (fine pointer):
// "Download image" primary, "Share image" secondary. Share-capable touch device: "Save or share"
// primary (the OS sheet holds "Save Image" + Instagram), "Download image" secondary.
// The primary keeps its label while preparing (aria-disabled + spinner, no "Preparing…" swap).
// A tap on a download button during prep runs once the blob is ready; a tap on share during prep
// shows the "try again in a moment" message (never await before share()).
import { h } from './dom.mjs';
import { icon } from './icons.mjs';
import { exportBlob as realExport } from '../export.mjs';
import { createPreparer, shareMode, shareOrDownload } from '../share.mjs';
import { buildLook, buildCaptionBlock } from './step-extras.mjs';
import { detectInAppBrowser } from '../in-app-browser.mjs';

const HINTS = {
  instagram: 'Tap ••• at the top right, then “Open in external browser”.',
  linkedin: 'Tap ••• at the top right, then “Open in browser”.',
  facebook: 'Tap ••• at the top right, then “Open in browser”.',
};
const userAgent = (deps = {}) => deps.ua ?? (deps.nav ?? globalThis.navigator)?.userAgent;
const finePointer = (mm = globalThis.matchMedia) => { try { return !!mm?.('(pointer: fine)')?.matches; } catch { return false; } };
const MIME_NAMES = { 'image/jpeg': 'JPG', 'image/png': 'PNG' };
// T-073: success line + hashtags to copy (event.hashtags joined by spaces).
export const hashtagText = (event) => event.hashtags.join(' ');
const SAVED = (event) => `Saved. Post it with ${event.hashtags[0]}`;
const SHARED = (event) => `Done. Post it with ${event.hashtags[0]}`; // the share sheet doesn't say whether the image was saved or sent
const COPIED = 'Copied. Paste them into your post.';
const PRIVACY_NOTE = 'Your photo stays on your device. No tracking, and no location data in the image.';

// One-line notice at the top of the steps for in-app users, so nobody builds a picture and gets stuck.
export function buildInAppNotice(deps = {}) {
  if (!detectInAppBrowser(userAgent(deps)).inApp) return null;
  return h('p', { class: 'notice', role: 'status' }, 'You can’t save images inside this app. ', h('a', { href: '#open-in-browser' }, 'Open this page in your browser first.'));
}

// Fallback panel: no share/download buttons, no export. Copy link, or show the URL to copy by hand.
function buildFallbackPanel(app, deps) {
  const { nav = globalThis.navigator, href = globalThis.location?.href } = deps;
  const status = h('p', { class: 'export-msg', role: 'status' });
  status.hidden = true;
  const urlBox = h('input', { type: 'text', readonly: true, class: 'url-box', 'aria-label': 'Page link' });
  urlBox.value = href;
  urlBox.hidden = true;
  const copy = h('button', { type: 'button', class: 'btn' }, 'Copy link');
  copy.addEventListener('click', async () => {
    try {
      await nav.clipboard.writeText(href); // throws if clipboard is missing or rejected
      urlBox.hidden = true;
      status.textContent = 'Link copied. Paste it into your browser.';
      status.hidden = false;
    } catch {
      urlBox.hidden = false;
      urlBox.focus();
      urlBox.select();
      status.textContent = 'Copying didn’t work. Copy the selected link yourself.';
      status.hidden = false;
    }
  });
  return h('div', { class: 'step' }, h('h2', { class: 'step-title', id: 'open-in-browser' }, 'Open this page in your browser'),
    h('p', {}, HINTS[app]), copy, urlBox, status);
}

// deps are injectable for tests: { exportBlob, nav, delay, ua, href, later, matchMedia }
export function buildDownloadStep(config, state, fontsReady, deps = {}) {
  const { exportBlob = realExport, nav = globalThis.navigator, delay, later, matchMedia } = deps;
  const { inApp, app } = detectInAppBrowser(userAgent(deps));
  if (inApp) return buildFallbackPanel(app, deps);
  const desktop = finePointer(matchMedia);
  const label = h('span', { class: 'btn-label' });
  const iconSlot = h('span', { class: 'btn-icon' });
  const spinner = h('span', { class: 'btn-spinner', 'aria-hidden': 'true' });
  spinner.hidden = true;
  // T-091: the spinner takes the icon's place (same slot, CSS swaps them), so the label never moves while preparing.
  const iconBox = h('span', { class: 'btn-icon-box' }, iconSlot, spinner);
  const primary = h('button', { type: 'button', class: 'btn btn-primary' }, iconBox, label);
  primary.setAttribute('aria-disabled', 'true');
  const secondary = h('button', { type: 'button', class: 'btn btn-secondary' }, 'Share image');
  secondary.hidden = true;
  // One announcement channel only (T-052c). Results: status paragraph. Errors: separate alert card, hidden when empty.
  const msg = h('p', { class: 'export-msg', role: 'status' });
  msg.hidden = true;
  const errCard = h('p', { class: 'error-card', role: 'alert' });
  errCard.hidden = true;
  // Quiet info line under the buttons (T-070): file type + size of the current format.
  const info = h('p', { class: 'export-info' });
  const setInfo = (s) => {
    const f = config.formats[s.format];
    info.textContent = `Fits Instagram and LinkedIn. ${MIME_NAMES[f.export.mimeType] ?? f.export.mimeType}, ${f.width} × ${f.height} pixels.`;
  };
  // T-102: the hashtag row is always there. Idle: the static hint (outside the status paragraph, so it is never announced)
  // + "Copy hashtags". Saved/shared: the status line replaces the hint and `is-saved` makes the button solid.
  const hint = h('p', { class: 'export-hint' }, 'Post it with ', h('strong', {}, config.event.hashtags[0]));
  const result = h('div', { class: 'export-result' });
  const setMsg = (text) => { msg.textContent = text; msg.hidden = !text; hint.hidden = !!text; };
  const setSavedLook = (on) => result.setAttribute('class', on ? 'export-result is-saved' : 'export-result');
  // "Copy hashtags": clipboard, else select-to-copy like the caption block.
  const tagBox = h('input', { type: 'text', readonly: true, class: 'url-box', 'aria-label': 'Hashtags' });
  tagBox.value = hashtagText(config.event);
  tagBox.hidden = true;
  const copyTags = h('button', { type: 'button', class: 'btn btn-secondary btn-small' }, 'Copy hashtags');
  copyTags.addEventListener('click', async () => {
    try {
      await nav.clipboard.writeText(tagBox.value);
      tagBox.hidden = true;
      setMsg(COPIED);
      setSavedLook(false);
    } catch {
      tagBox.hidden = false;
      tagBox.focus();
      tagBox.select();
      setMsg('Copying didn’t work. Copy the selected hashtags yourself.');
    }
  });
  // Result row (T-089/T-102): hint or message, "Copy hashtags", or the select-to-copy box, directly above the button.
  result.append(hint, msg, copyTags, tagBox);
  // Phones (< 900px): the primary and its feedback sit in a fixed bar. --bar-h (its height without the bottom padding) reserves page space and
  // scroll-padding-bottom, so nothing hides under it. Feedback sits above the button (DOM order).
  const bar = h('div', { class: 'cta-bar' }, errCard, result, primary);
  // The bottom padding is the safe area, which changes while Safari's toolbar slides; the CSS reserves its maximum instead,
  // so the page length stays the same during a scroll (T-115).
  const syncBar = () => {
    const pad = parseFloat(globalThis.getComputedStyle?.(bar).paddingBottom) || 0;
    globalThis.document?.documentElement?.style?.setProperty('--bar-h', `${bar.offsetHeight - pad}px`);
  };
  // border-box, so a change of the bar's padding is observed too (T-103).
  if (globalThis.ResizeObserver) new ResizeObserver(syncBar).observe(bar, { box: 'border-box' });
  // No scrolling after a result (T-089): "Copy hashtags" sits in the result row beside the message, already in view.
  const setSaved = (text = SAVED(config.event)) => { setMsg(text); setSavedLook(true); syncBar(); };
  const setErr = (text) => { errCard.textContent = text; errCard.hidden = !text; };
  const setPreparing = (on) => {
    spinner.hidden = !on;
    primary.setAttribute('aria-disabled', on ? 'true' : 'false');
  };
  let busy = false; // a share is pending: onChange must not re-enable the buttons
  let retry = false; // primary acts as "Try again" after an export error
  let downloadWhenReady = false; // download tapped during prep: run it once the blob is ready

  // Which button does what (T-070 device split). shareNow is refined on every ready result.
  let shareNow = shareMode(nav, new File([new Blob()], 'share-image.jpg', { type: 'image/jpeg' })) === 'share';
  const actionSet = () => desktop
    ? { main: 'Download image', mainShares: false, alt: 'Share image', showAlt: shareNow, altShares: true }
    : shareNow
      ? { main: 'Save or share', mainShares: true, alt: 'Download image', showAlt: true, altShares: false }
      : { main: 'Download image', mainShares: false, alt: '', showAlt: false, altShares: false };

  const prep = createPreparer({
    make: async () => {
      await fontsReady; // never rejects; don't draw with the fallback font while the real one loads
      return exportBlob(config, state.get());
    },
    delay,
    later,
    onChange() {
      const wasRetry = retry;
      const r = prep.get();
      const err = prep.getError();
      setMsg('');
      tagBox.hidden = true;
      setSavedLook(false);
      setErr('');
      retry = false;
      if (err) {
        setErr(err.message);
        retry = true;
        label.textContent = 'Try again';
        setPreparing(false);
      } else if (r) {
        r.file = new File([r.blob], `uxcamp-europe-share-image.${r.mimeType === 'image/png' ? 'png' : 'jpg'}`, { type: r.mimeType });
        shareNow = shareMode(nav, r.file) === 'share';
        const a = actionSet();
        label.textContent = a.main;
        iconSlot.replaceChildren(icon(a.mainShares ? 'share' : 'download'));
        secondary.textContent = a.alt;
        secondary.hidden = !a.showAlt;
        setPreparing(false);
        if (downloadWhenReady && !busy) {
          downloadWhenReady = false;
          download();
        }
      } else {
        // Preparing: the label keeps its meaning (R4) — no "Preparing image…" swap. Spinner +
        // aria-disabled say "not ready"; a download tap during prep is deferred, not lost.
        const a = actionSet();
        if (wasRetry || !label.textContent) label.textContent = a.main;
        iconSlot.replaceChildren(icon(a.mainShares ? 'share' : 'download'));
        secondary.textContent = a.alt;
        secondary.hidden = !a.showAlt;
        setPreparing(true);
      }
      primary.disabled = secondary.disabled = busy; // a pending share keeps both truly disabled
    },
  });

  // Re-reads prep.get(): a state change during a pending share drops the result. Returns false if there is none.
  const download = () => {
    const r = prep.get();
    if (!r) { setMsg('Your image is almost ready. Try again in a moment.'); return false; }
    h('a', { href: r.url, download: r.file.name }).click();
    setSaved();
    return true;
  };
  // A tap while the blob is still building: download waits for the ready blob; share never awaits
  // before share() (activation), so it only gets the "try again" message.
  const tapWhilePreparing = (shares) => {
    if (shares) setMsg('Your image is almost ready. Try again in a moment.');
    else downloadWhenReady = true;
  };
  // Share with the pre-made file. Both buttons can be the share button (touch primary, desktop secondary).
  // Called straight from the tap, nothing awaited before share(), to keep the user activation.
  const shareFlow = async (r) => {
    busy = true;
    primary.disabled = secondary.disabled = true;
    let downloaded = true;
    try {
      const res = await shareOrDownload(nav, r.file, () => { downloaded = download(); });
      if (res.outcome === 'shared') setSaved(SHARED(config.event));
      else if (res.message && downloaded) setMsg(res.message); // else keep the "almost ready" message
    } finally {
      busy = false;
      primary.disabled = secondary.disabled = false;
    }
  };
  primary.addEventListener('click', async () => {
    if (retry) return prep.schedule();
    const r = prep.get();
    if (!r) return tapWhilePreparing(actionSet().mainShares);
    if (!actionSet().mainShares) {
      download();
      return;
    }
    await shareFlow(r);
  });
  secondary.addEventListener('click', async () => {
    const r = prep.get();
    if (!r) return tapWhilePreparing(actionSet().altShares);
    if (!actionSet().altShares) {
      download();
      return;
    }
    await shareFlow(r); // desktop with Web Share: "Share image" shares (T-086)
  });

  state.subscribe(prep.schedule);
  state.subscribe(setInfo);
  setInfo(state.get());
  fontsReady.then(prep.schedule);
  prep.schedule();
  return h('div', { class: 'step' }, h('h2', { class: 'sr-only' }, 'Share your image'), buildLook(config, state), buildCaptionBlock(config, state), bar, secondary, info, h('p', { class: 'export-info' }, PRIVACY_NOTE));
}
