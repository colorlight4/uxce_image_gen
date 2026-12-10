// Step 3 (M1): download button. Share sheet replaces/extends this in M4.
import { h } from './dom.mjs';
import { exportBlob } from '../export.mjs';
import { announce } from '../a11y.mjs';
import { buildLook, buildCaptionBlock } from './step-extras.mjs';

export function buildDownloadStep(config, state, fontsReady) {
  let lastUrl;
  const btn = h('button', { type: 'button', class: 'btn' }, 'Download image');
  const msg = h('p', { class: 'export-msg', role: 'status' });
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    msg.className = 'export-msg';
    msg.setAttribute('role', 'status');
    msg.textContent = 'Creating image…';
    try {
      await fontsReady; // never rejects; export must not draw with the fallback font while the real one loads
      const { blob, mimeType } = await exportBlob(config, state.get());
      if (lastUrl) URL.revokeObjectURL(lastUrl);
      lastUrl = URL.createObjectURL(blob);
      const a = h('a', { href: lastUrl, download: `uxcamp-europe-sharepic.${mimeType === 'image/png' ? 'png' : 'jpg'}` });
      a.click();
      msg.textContent = `Done (${Math.round(blob.size / 1024)} KB). Check your downloads.`;
    } catch (e) {
      msg.className = 'export-msg error-card';
      msg.setAttribute('role', 'alert');
      msg.textContent = e.message;
    }
    announce(msg.textContent);
    btn.disabled = false;
  });
  return h('div', { class: 'step' }, h('h2', { class: 'step-title' }, '3. Download'), buildLook(config, state), buildCaptionBlock(config, state), btn, msg);
}
