// Bootstrap: load + validate config, build state and UI. Invalid config → banner, nothing else starts.
import { loadConfig } from './config-loader.mjs';
import { createState, initialState, applyPhaseTick } from './state.mjs';
import { showConfigBanner } from './ui/banner.mjs';
import { buildImageStep } from './ui/step-image.mjs';
import { buildTaglineStep } from './ui/step-tagline.mjs';
import { buildPreview } from './ui/preview.mjs';
import { buildPosterRail } from './ui/poster-rail.mjs';
import { buildFormatPicker } from './ui/format-picker.mjs';
import { buildCropControl } from './ui/crop-control.mjs';
import { buildDownloadStep, buildInAppNotice } from './ui/step-download.mjs';
import { loadFonts } from './fonts.mjs';
import { announce } from './a11y.mjs';
import { h } from './ui/dom.mjs';
import { applyBrand, applyLayout } from './theme.mjs';
import { buildHeader, buildFooter } from './ui/site.mjs';

const app = document.getElementById('app');
const result = await loadConfig();
if (!result.ok) {
  app.hidden = false;
  document.getElementById('loading').remove();
  showConfigBanner(app, result.errors, result.file);
} else {
  const { config } = result;
  applyBrand(config);
  applyLayout(config);
  const { event } = config;
  document.title = `${event.name} ${event.year} share image generator`;
  document.getElementById('subtitle').textContent = event.dateLine;
  document.getElementById('site-header').replaceWith(buildHeader(config));
  document.getElementById('site-footer').replaceWith(buildFooter(config));
  const state = createState(initialState(config, new Date(), new URLSearchParams(location.search).get('phase')));
  const preview = buildPreview(config, state);
  const rail = buildPosterRail(config, state); // phones; on desktop the big preview and the text list (css/style.css)
  const crop = buildCropControl(config, state, preview.canvas);
  app.querySelector('#preview').append(rail.el, preview.el, h('div', { class: 'under' }, rail.dots, rail.hint, crop.open), crop.el);
  const refresh = () => { preview.refresh(); rail.refresh(); };
  const { phase, phaseIsTest } = state.get();
  // Auto mode: move to the next phase on an open page (SPEC R3). Skipped for ?phase= tests.
  if (config.phase.mode === 'auto' && !phaseIsTest) {
    const tick = () => applyPhaseTick(config, state, new Date(), announce);
    setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
  }
  if (phaseIsTest) app.querySelector('#phase-hint').append(h('p', { class: 'phase-hint' }, `phase: ${phase} (test)`));
  // Not awaited at load: a slow font must not block the UI. Render falls back to system font until it loads.
  const fontsReady = loadFonts(config);
  // Format picker = the third choice, after the tagline (hidden entirely when only one format is enabled).
  app.querySelector('#steps').append(...[buildInAppNotice()].filter(Boolean), buildImageStep(config, state), buildTaglineStep(config, state), buildFormatPicker(config, state), buildDownloadStep(config, state, fontsReady));
  // T-092: show the page once, with the picture in its real fonts. The brand fonts are small and local, so this wait is short; after
  // 1 s the page shows anyway (system font, swapped when the fonts arrive) rather than keep the user waiting.
  await Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1000))]);
  app.hidden = false;
  document.getElementById('loading').remove();
  refresh();
  fontsReady.then(({ ok, failed }) => {
    if (!ok) {
      const msg = `Font could not be loaded (${failed.map((f) => f.file).join(', ')}); using a system font instead.`;
      app.querySelector('#notice').replaceChildren(h('p', { class: 'notice' }, msg));
      announce(msg);
    }
    refresh();
  });
}
