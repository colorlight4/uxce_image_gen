// Bootstrap: load + validate config, build state and UI. Invalid config → banner, nothing else starts.
import { loadConfig } from './config-loader.mjs';
import { createState, initialState } from './state.mjs';
import { showConfigBanner } from './ui/banner.mjs';
import { buildImageStep } from './ui/step-image.mjs';
import { buildTaglineStep } from './ui/step-tagline.mjs';
import { buildPreview } from './ui/preview.mjs';
import { loadFonts } from './fonts.mjs';
import { announce } from './a11y.mjs';
import { h } from './ui/dom.mjs';

const app = document.getElementById('app');
const result = await loadConfig();
if (!result.ok) {
  showConfigBanner(app, result.errors, result.file);
} else {
  const { config } = result;
  for (const [name, value] of Object.entries(config.brand.colors)) document.documentElement.style.setProperty(`--c-${name}`, value);
  const state = createState(initialState(config, new Date(), new URLSearchParams(location.search).get('phase')));
  const preview = buildPreview(config, state);
  app.querySelector('#preview').append(preview.el);
  app.querySelector('#steps').append(buildImageStep(config, state), buildTaglineStep(config, state));
  app.hidden = false;
  document.getElementById('loading').remove();
  preview.refresh();
  // Not awaited: a slow font must not block the UI. Render falls back to system font until it loads.
  loadFonts(config).then(({ ok, failed }) => {
    if (!ok) {
      const msg = `Font could not be loaded (${failed.map((f) => f.file).join(', ')}); using a system font instead.`;
      app.querySelector('#notice').replaceChildren(h('p', { class: 'notice', role: 'status' }, msg));
      announce(msg);
    }
    preview.refresh();
  });
}
