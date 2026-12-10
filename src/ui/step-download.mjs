// Step 3: share (where the browser can share files) or download, from a pre-generated blob.
// The tap handlers never render: that would burn the user activation iOS needs for share().
import { h } from './dom.mjs';
import { exportBlob as realExport } from '../export.mjs';
import { createPreparer, shareMode, shareOrDownload } from '../share.mjs';
import { buildLook, buildCaptionBlock } from './step-extras.mjs';

// deps are injectable for tests: { exportBlob, nav, delay }
export function buildDownloadStep(config, state, fontsReady, deps = {}) {
  const { exportBlob = realExport, nav = globalThis.navigator, delay } = deps;
  const primary = h('button', { type: 'button', class: 'btn' }, 'Preparing image…');
  primary.disabled = true;
  const secondary = h('button', { type: 'button', class: 'btn btn-secondary' }, 'Download instead');
  secondary.hidden = true;
  // One announcement channel only (T-052c): this role=status/alert paragraph, not announce().
  const msg = h('p', { class: 'export-msg', role: 'status' });
  const setMsg = (text, isError = false) => {
    msg.className = isError ? 'export-msg error-card' : 'export-msg';
    msg.setAttribute('role', isError ? 'alert' : 'status');
    msg.textContent = text;
  };

  const prep = createPreparer({
    make: async () => {
      await fontsReady; // never rejects; don't draw with the fallback font while the real one loads
      return exportBlob(config, state.get());
    },
    delay,
    onChange() {
      const r = prep.get();
      const err = prep.getError();
      msg.textContent = '';
      secondary.hidden = true;
      primary.disabled = true;
      primary.textContent = 'Preparing image…';
      if (err) {
        setMsg(err.message, true);
        primary.textContent = 'Download image';
      } else if (r) {
        r.file = new File([r.blob], `uxcamp-europe-sharepic.${r.mimeType === 'image/png' ? 'png' : 'jpg'}`, { type: r.mimeType });
        const share = shareMode(nav, r.file) === 'share';
        primary.textContent = share ? 'Share image' : 'Download image';
        secondary.hidden = !share;
        primary.disabled = false;
      }
    },
  });

  const download = () => {
    const r = prep.get();
    h('a', { href: r.url, download: r.file.name }).click();
  };
  primary.addEventListener('click', async () => {
    const r = prep.get();
    if (!r) return;
    if (shareMode(nav, r.file) !== 'share') {
      download();
      setMsg(`Done (${Math.round(r.blob.size / 1024)} KB). Check your downloads.`);
      return;
    }
    const res = await shareOrDownload(nav, r.file, download);
    if (res.message) setMsg(res.message);
  });
  secondary.addEventListener('click', () => {
    if (!prep.get()) return;
    download();
    setMsg(`Done (${Math.round(prep.get().blob.size / 1024)} KB). Check your downloads.`);
  });

  state.subscribe(prep.schedule);
  fontsReady.then(prep.schedule);
  prep.schedule();
  return h('div', { class: 'step' }, h('h2', { class: 'step-title' }, '3. Download'), buildLook(config, state), buildCaptionBlock(config, state), primary, secondary, msg);
}
