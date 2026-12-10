// Preview canvas: renders via renderScene, rAF-batched, sized to CSS width × devicePixelRatio.
import { h } from './dom.mjs';
import { buildScene, loadAssets, renderScene } from '../render.mjs';

export function buildPreview(config, state) {
  const canvas = h('canvas', { class: 'preview-canvas', role: 'img' });
  const errors = h('div', { class: 'asset-errors' });
  const root = h('section', { class: 'preview', 'aria-label': 'Preview' }, canvas, errors);

  let raf = 0;
  let token = 0;
  async function draw() {
    raf = 0;
    const mine = ++token;
    const scene = buildScene(config, state.get());
    canvas.style.aspectRatio = `${scene.format.width} / ${scene.format.height}`; // before first paint
    const { assets, missing } = await loadAssets(scene);
    if (mine !== token) return; // a newer state superseded this render
    if (scene.upload && scene.upload !== state.get().upload) return; // bitmap was closed by a replacement; the next draw is scheduled
    canvas.style.aspectRatio = `${scene.format.width} / ${scene.format.height}`;
    const cssWidth = canvas.clientWidth || 360;
    canvas.width = Math.round(cssWidth * (window.devicePixelRatio || 1));
    canvas.height = Math.round(canvas.width * scene.format.height / scene.format.width);
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / scene.format.width, 0, 0, canvas.width / scene.format.width, 0, 0);
    renderScene(ctx, scene, assets);
    canvas.setAttribute('aria-label', `Preview: ${scene.texts.tagline} ${scene.texts.headline}`);
    errors.replaceChildren(...missing.map((m) =>
      h('p', { class: 'error-card', role: 'alert' }, `Missing ${m.role} file: `, h('code', {}, m.file ?? '(none configured)'), ` — ${m.message}`)));
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };

  state.subscribe(schedule);
  new ResizeObserver(schedule).observe(canvas);
  return { el: root, canvas, refresh: schedule };
}
