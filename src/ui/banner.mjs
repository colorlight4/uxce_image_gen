// Full-page config error banner (ARCHITECTURE: invalid config → banner, app does not start).
import { h } from './dom.mjs';
import { versionText } from './site.mjs';

export function showConfigBanner(root, errors, file) {
  root.replaceChildren(
    h('section', { class: 'banner', role: 'alert' },
      // no `file` = something could not be loaded or read; a visitor can hit that while a deploy goes live (T-109)
      h('h1', {}, file ? 'The config is not valid' : 'The page could not be loaded'),
      h('p', {}, file ? `${file} has ${errors.length} problem(s). Fix them in the config file and reload.` : 'Reload it. If it stays like this, try again in a few minutes.'),
      h('ul', {}, ...errors.map((e) => h('li', {}, h('code', {}, e)))),
      ...(versionText() ? [h('p', {}, versionText())] : []),
    ),
  );
}
