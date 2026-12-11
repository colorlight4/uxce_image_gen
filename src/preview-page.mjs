// Maintainer preview: every enabled format × phase × image, rendered one cell at a time. Not linked from index.html.
import { loadConfig } from './config-loader.mjs';
import { initialState } from './state.mjs';
import { buildScene, loadAssets, renderScene } from './render.mjs';
import { previewCells } from './preview-cells.mjs';
import { showConfigBanner } from './ui/banner.mjs';
import { loadFonts } from './fonts.mjs';
import { h } from './ui/dom.mjs';

const CELL_WIDTH = 320;
const app = document.getElementById('app');
const result = await loadConfig();
if (!result.ok) {
  showConfigBanner(app, result.errors, result.file);
} else {
  const { config } = result;
  for (const [name, value] of Object.entries(config.brand.colors)) document.documentElement.style.setProperty(`--c-${name}`, value);
  await loadFonts(config); // failures fall back to a system font, as in the app
  // Neutral grey checkerboard standing in for a user photo.
  const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(800, 800) : Object.assign(document.createElement('canvas'), { width: 800, height: 800 });
  const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#bbb' : '#888'; x.fillRect(i * 100, j * 100, 100, 100); }
  const placeholder = await createImageBitmap(c);

  app.replaceChildren(h('h1', {}, 'Preview: all formats × phases × images'));
  const cells = [];
  let group, groupName;
  for (const cell of previewCells(config)) {
    if (cell.formatName !== groupName) {
      groupName = cell.formatName;
      group = h('div', { class: 'preview-grid' });
      app.append(h('h2', {}, groupName), group);
    }
    const canvas = h('canvas', { class: 'preview-cell-canvas' });
    const note = h('p', { class: 'preview-caption' });
    group.append(h('figure', { class: 'preview-cell' }, canvas, h('figcaption', {}, note)));
    cells.push({ ...cell, canvas, note });
  }
  for (const cell of cells) { // sequential on purpose: bounded memory
    const { formatName, phase, imageId, canvas, note } = cell;
    const label = `${formatName} · ${phase} · ${imageId ?? 'upload'} · longest tagline`;
    try {
      const state = { ...initialState(config, new Date(), phase), format: formatName, imageId, upload: imageId ? null : placeholder };
      const longest = config.phases[phase].taglines.reduce((a, b) => (b.length > a.length ? b : a), '');
      const scene = buildScene(config, { ...state, texts: {} });
      scene.texts.tagline = longest;
      const { assets, missing } = await loadAssets(scene);
      canvas.width = CELL_WIDTH * (window.devicePixelRatio || 1);
      canvas.height = Math.round(canvas.width * scene.format.height / scene.format.width);
      canvas.style.aspectRatio = `${scene.format.width} / ${scene.format.height}`;
      const ctx = canvas.getContext('2d');
      const k = canvas.width / scene.format.width;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      renderScene(ctx, scene, assets);
      note.textContent = label;
      if (missing.length) note.after(h('p', { class: 'error-card', role: 'alert' }, missing.map((m) => `Missing ${m.role}: ${m.file ?? '(none)'} — ${m.message}`).join('; ')));
    } catch (e) {
      note.textContent = label;
      note.after(h('p', { class: 'error-card', role: 'alert' }, `Render failed: ${e.message}`));
    }
  }
}
