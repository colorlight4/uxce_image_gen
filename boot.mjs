// Loads CSS and the app as one set (T-085). GitHub Pages lets browsers keep files for 10 minutes, so a plain
// <link>/<script> can mix yesterday's modules with today's. Here only this tiny file is cached; it reads the
// deploy id from build-id.json (always revalidated) and loads css + modules from v/<id>/, a folder that holds
// exactly one deploy. No build-id.json (local serving) → the unversioned paths in the repo.
// Self-contained on purpose: no imports, so a stale copy of this file can never disagree with the app.
const root = document.documentElement;
const entry = root.dataset.entry || 'src/main.mjs';
let id = '';
try {
  const res = await fetch('build-id.json', { cache: 'no-cache' });
  if (res.ok) {
    const build = await res.json();
    id = String(build.id || '');
    if (build.version) root.dataset.version = build.version; // shown in the footer and on the error screens (T-114)
  }
} catch { /* local: no id */ }
const base = id ? `v/${encodeURIComponent(id)}/` : '';
try {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = `${base}css/style.css`;
  const styled = new Promise((resolve) => { css.onload = css.onerror = resolve; }); // never block the app on the stylesheet
  document.head.append(css);
  await styled;
  await import(`./${base}${entry}`);
} catch (e) {
  const loading = document.getElementById('loading') ?? document.querySelector('main p');
  if (loading) loading.textContent = `The page could not be loaded (${e?.message ?? e}). Reload it; if it stays like this, try again in a few minutes.${root.dataset.version ? ` Version ${root.dataset.version}` : ''}`;
}
