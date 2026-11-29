// Full-page config error banner (ARCHITECTURE: invalid config → banner, app does not start).
import { h } from './dom.mjs';

export function showConfigBanner(root, errors, file) {
  root.replaceChildren(
    h('section', { class: 'banner', role: 'alert' },
      h('h1', {}, 'The config is not valid'),
      h('p', {}, `${file ?? 'The config'} has ${errors.length} problem(s). Fix them in the config file and reload.`),
      h('ul', {}, ...errors.map((e) => h('li', {}, h('code', {}, e)))),
    ),
  );
}
