// Bootstrap: load + validate config, build state and UI. Invalid config → banner, nothing else starts.
import { loadConfig } from './config-loader.mjs';
import { createState, initialState } from './state.mjs';
import { showConfigBanner } from './ui/banner.mjs';
import { buildImageStep } from './ui/step-image.mjs';
import { buildTaglineStep } from './ui/step-tagline.mjs';

const app = document.getElementById('app');
const result = await loadConfig();
if (!result.ok) {
  showConfigBanner(app, result.errors, result.file);
} else {
  const { config } = result;
  for (const [name, value] of Object.entries(config.brand.colors)) document.documentElement.style.setProperty(`--c-${name}`, value);
  const state = createState(initialState(config, new Date(), new URLSearchParams(location.search).get('phase')));
  app.querySelector('#steps').append(buildImageStep(config, state), buildTaglineStep(config, state));
  app.hidden = false;
  document.getElementById('loading').remove();
}
