// Preview canvas: renders via renderScene, rAF-batched, sized to CSS width × devicePixelRatio.
// T-068: the dashed grid-crop lines + caption appear only when features.gridOverlay is on.
import { h } from './dom.mjs';
import { gridCropRect, gridCropScale } from '../grid-crop.mjs';
import { buildScene, loadAssets, renderScene } from '../render.mjs';

export function buildPreview(config, state) {
  const canvas = h('canvas', { class: 'preview-canvas', role: 'img' });
  const errors = h('div', { class: 'asset-errors' });
  const caption = h('p', { class: 'preview-caption' }, 'Dashed lines: what your profile grid shows.');
  caption.hidden = true;
  const root = h('section', { class: 'preview', 'aria-label': 'Preview' }, canvas, caption, errors);
  const showGrid = config.features.gridOverlay === true;
  let shownKey = '';

  let raf = 0;
  let token = 0;
  async function draw() {
    raf = 0;
    const mine = ++token;
    const scene = buildScene(config, state.get());
    canvas.style.aspectRatio = `${scene.format.width} / ${scene.format.height}`; // before first paint
    canvas.style.setProperty('--ar', scene.format.width / scene.format.height); // CSS caps width by viewport height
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
    const show = showGrid && scene.formatName === 'portrait';
    caption.hidden = !show;
    if (show) drawGridCrop(ctx, scene.format, canvas);
    // Headline is optional (T-075): the alt text reads tagline → headline (if any) → event name (the logo), as one sentence.
    const texts = [scene.texts.tagline, scene.texts.headline, assets.logo ? config.event.name : ''].filter(Boolean).join(' ');
    canvas.setAttribute('aria-label', `Preview, ${scene.formatName} format: ${texts}`);
    const key = missing.map((m) => `${m.role}:${m.file}`).join('|');
    if (key === shownKey) return; // same list: don't rebuild, or screen readers re-announce the alerts
    shownKey = key;
    errors.replaceChildren(...missing.map((m) =>
      h('p', { class: 'error-card', role: 'alert' }, `Missing ${m.role} file: `, h('code', {}, m.file ?? '(none configured)'), ` — ${m.message}`)));
  }
  const schedule = () => { if (!raf) raf = requestAnimationFrame(draw); };

  state.subscribe(schedule);
  new ResizeObserver(schedule).observe(canvas);
  return { el: root, canvas, refresh: schedule };
}

// Preview-only (never exported): Instagram's 3:4 profile-grid crop as two dashed lines, white over dark so they show on any photo.
export function drawGridCrop(ctx, { width, height }, canvas) {
  const { x, w } = gridCropRect(width, height);
  // format px per CSS px; the ctx transform then scales to device px, so the line is 2 CSS px and dashes 6 CSS px at any size/dpr
  const s = gridCropScale(width, canvas.getBoundingClientRect?.().width);
  ctx.save();
  ctx.lineWidth = 2 * s;
  for (const [color, offset] of [['rgba(0,0,0,.6)', 0], ['rgba(255,255,255,.9)', 6 * s]]) {
    ctx.strokeStyle = color;
    ctx.setLineDash([6 * s, 6 * s]);
    ctx.lineDashOffset = offset;
    ctx.beginPath();
    for (const lx of [x, x + w]) { ctx.moveTo(lx, 0); ctx.lineTo(lx, height); }
    ctx.stroke();
  }
  ctx.restore();
}
