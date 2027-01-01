// Crop interaction (SPEC R5/R8): drag + pinch (Pointer Events), zoom slider, keyboard (arrows, +/-).
// Math lives in crop.mjs; offsets are format px, so CSS-px pointer deltas are scaled by format.width / clientWidth.
// T-068: possible only for an uploaded photo, or any photo when features.organizerCrop is on.
// T-121: and only in the move mode, opened by "Move or zoom photo" and ended by "Done", Escape or choosing an event photo.
// Outside it gestures do nothing, so phones can swipe and scroll over the poster. The control is visible = the mode is on;
// the CSS reads the mode from that.
import { h } from './dom.mjs';
import { panBy, zoomTo, pinchAnchor, MAX_SCALE } from '../crop.mjs';
import { loadImage, DEFAULT_CROP } from '../render.mjs';

export function buildCropControl(config, state, canvas) {
  const active = () => config.formats[state.get().format]; // read per gesture: the format can change live
  const slider = h('input', { type: 'range', id: 'crop-zoom', min: 1, max: MAX_SCALE, step: 0.01, value: 1, 'aria-label': 'Zoom photo' });
  const help = h('span', { id: 'crop-help', class: 'sr-only' }, 'Drag or use arrow keys to move the photo, plus and minus to zoom.');
  const done = h('button', { type: 'button', class: 'adjust-done' }, 'Done');
  const root = h('div', { class: 'crop-control', hidden: true }, h('label', { for: 'crop-zoom' }, 'Zoom'), slider, help, done);
  const open = h('button', { type: 'button', class: 'adjust' }, 'Move or zoom photo');
  canvas.setAttribute('aria-describedby', 'crop-help');

  const pts = new Map(); // pointerId → {x, y} in CSS px
  let moving = false; // the move mode
  let eventPhoto; // null while an own photo shows
  const sync = (s) => {
    const photo = s.upload ? null : s.imageId;
    if (photo && photo !== eventPhoto) moving = false; // an event photo was chosen; another own photo keeps the mode
    eventPhoto = photo;
    root.hidden = !moving;
    open.hidden = moving || !(s.upload || config.features.organizerCrop === true);
    canvas.tabIndex = moving ? 0 : -1; // -1: out of the tab order while gestures are inert
    slider.value = (s.crops[s.format] ?? DEFAULT_CROP).scale;
  };
  const setMoving = (on) => {
    moving = on;
    pts.clear();
    sync(state.get());
    (on ? done : open).focus();
  };
  open.addEventListener('click', () => setMoving(true));
  done.addEventListener('click', () => setMoving(false));
  document.addEventListener('keydown', (e) => { if (moving && e.key === 'Escape') setMoving(false); });

  const unit = () => active().width / (canvas.clientWidth || active().width); // CSS px → format px
  const photoSize = async () => {
    const up = state.get().upload;
    if (up) return [up.width, up.height];
    const img = await loadImage(config.images.find((i) => i.id === state.get().imageId).file);
    return [img.naturalWidth, img.naturalHeight];
  };
  // Run fn(w, h, crop, box) → new crop for the active format; drops the update if the image or format changed while decoding.
  async function update(fn) {
    if (!moving) return;
    const before = state.get();
    const fmt = before.format;
    let size;
    try { size = await photoSize(); } catch { return; } // missing photo is already reported by the preview
    const cur = state.get();
    if (cur.imageId !== before.imageId || cur.upload !== before.upload || cur.format !== fmt) return;
    const crop = fn(...size, cur.crops[fmt] ?? DEFAULT_CROP, config.formats[fmt].photo);
    state.set({ crops: { ...cur.crops, [fmt]: crop } });
  }

  let lastDist = 0;
  const centre = () => { const r = canvas.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  canvas.addEventListener('pointerdown', (e) => {
    if (!moving) return;
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    lastDist = 0;
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    const k = unit(), format = active();
    if (pts.size === 1) return void update((w, hh, c, box) => panBy(w, hh, box, c, dx * k, dy * k));
    if (pts.size === 2) {
      const [a, b] = [...pts.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const prev = lastDist; lastDist = dist;
      if (!prev) return;
      const [cx, cy] = centre();
      const [mx, my] = pinchAnchor((a.x + b.x) / 2 - cx, (a.y + b.y) / 2 - cy, k, format.photo, format);
      update((w, hh, c, box) => zoomTo(w, hh, box, c, c.scale * dist / prev, mx, my));
    }
  });
  const end = (e) => { pts.delete(e.pointerId); lastDist = 0; };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);

  slider.addEventListener('input', () => update((w, hh, c, box) => zoomTo(w, hh, box, c, Number(slider.value))));
  canvas.addEventListener('keydown', (e) => {
    if (!moving) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return; // keep browser zoom (Ctrl/Cmd +/-) working
    const step = 20 * unit(), arrows = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    if (arrows[e.key]) { e.preventDefault(); update((w, hh, c, box) => panBy(w, hh, box, c, ...arrows[e.key])); }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); update((w, hh, c, box) => zoomTo(w, hh, box, c, c.scale + 0.1)); }
    else if (e.key === '-') { e.preventDefault(); update((w, hh, c, box) => zoomTo(w, hh, box, c, c.scale - 0.1)); }
  });
  state.subscribe(sync);
  sync(state.get());
  return { el: root, open };
}
