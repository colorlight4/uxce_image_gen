// Phones (< 900px): one finished poster per line of the active phase, side by side; swiping picks the line (T-120).
// Each poster is a label around a real radio, so keyboard and VoiceOver can choose without swiping. The CSS decides when
// the rail shows (not on desktop, not in the move mode); while it is hidden it has no width and nothing is drawn.
import { h } from './dom.mjs';
import { buildScene, loadAssets, renderScene } from '../render.mjs';
import { drawGridCrop } from './preview.mjs';

const SETTLE_MS = 100; // no scroll event for this long = the rail stands still (Safari before 26.2 has no scrollend)

export function buildPosterRail(config, state) {
  const rail = h('div', { class: 'rail', role: 'radiogroup', 'aria-label': 'Text' });
  const dots = h('div', { class: 'dots', 'aria-hidden': 'true' });
  const hint = h('p', { class: 'hint' }, 'Swipe to change the text');
  let posters = []; // { card, input, canvas, dot } per line
  let last = {}; // the state shown now
  let swiped = false; // the line comes from the rail itself: it already stands there, don't scroll it
  let timer;
  let gliding = false; // the rail scrolls by itself to a chosen poster: the ones it passes are not a choice
  let raf = 0;
  let token = 0;

  const build = (phase) => {
    const hadFocus = posters.some((p) => p.input === document.activeElement); // a rebuild would drop focus to <body>
    posters = config.phases[phase].taglines.map((line, i) => {
      const input = h('input', { type: 'radio', name: 'card', value: i, 'aria-label': line });
      const canvas = h('canvas', { 'aria-hidden': 'true' });
      return { input, canvas, card: h('label', { class: 'card' }, input, canvas), dot: h('i') };
    });
    rail.replaceChildren(...posters.map((p) => p.card));
    dots.replaceChildren(...posters.map((p) => p.dot));
    return hadFocus;
  };

  // smooth comes from the CSS, so reduced motion jumps instead
  const centre = (behavior = 'auto') => {
    clearTimeout(timer);
    const card = posters[last.taglineIndex]?.card;
    gliding = true;
    if (card) rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2, behavior });
  };

  async function draw() {
    cancelAnimationFrame(raf); // the ResizeObserver may draw before a planned frame
    raf = 0;
    const mine = ++token;
    if (!rail.clientWidth) return; // hidden; the ResizeObserver draws when it shows again
    const s = state.get();
    const scenes = posters.map((_, i) => buildScene(config, { ...s, taglineIndex: i }));
    const { assets } = await loadAssets(scenes[0]); // the same files for every line; the preview reports missing ones
    if (mine !== token) return; // a newer state arrived (and may have closed this photo)
    scenes.forEach((scene, i) => {
      const { canvas } = posters[i];
      const { width, height } = scene.format;
      canvas.width = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1));
      canvas.height = Math.round(canvas.width * height / width);
      const ctx = canvas.getContext('2d');
      ctx.setTransform(canvas.width / width, 0, 0, canvas.width / width, 0, 0);
      renderScene(ctx, scene, assets);
      if (config.features.gridOverlay === true && scene.formatName === 'portrait') drawGridCrop(ctx, scene.format, canvas);
    });
  }
  const schedule = () => { token++; if (!raf) raf = requestAnimationFrame(draw); };

  const sync = (s) => {
    const old = last;
    last = s;
    const rebuilt = s.phase !== old.phase;
    const hadFocus = rebuilt && build(s.phase);
    const { width, height } = config.formats[s.format];
    rail.style.setProperty('--ar', width / height);
    rail.hidden = dots.hidden = hint.hidden = s.taglineIndex < 0; // own text: no poster here, the CSS shows the big preview
    posters.forEach(({ card, input, dot }, i) => {
      const on = i === s.taglineIndex;
      input.checked = on;
      card.classList.toggle('on', on);
      dot.classList.toggle('on', on);
    });
    if (hadFocus) posters[s.taglineIndex]?.input.focus({ preventScroll: true });
    if (Object.keys(s).some((k) => k !== 'taglineIndex' && s[k] !== old[k])) schedule(); // another line changes no poster
    if (rebuilt) centre('instant');
    else if (s.taglineIndex !== old.taglineIndex && !swiped) centre();
  };

  rail.addEventListener('change', (e) => { if (e.target.name === 'card') state.set({ taglineIndex: Number(e.target.value) }); });
  // The poster nearest to the centre is the chosen one, already during the swipe: "Save or share" must never use the line before.
  const pick = () => {
    if (!rail.clientWidth) return;
    const middle = rail.scrollLeft + rail.clientWidth / 2;
    const away = posters.map(({ card }) => Math.abs(card.offsetLeft + card.offsetWidth / 2 - middle));
    const i = away.indexOf(Math.min(...away));
    if (i === state.get().taglineIndex) return;
    swiped = true;
    state.set({ taglineIndex: i });
    swiped = false;
  };
  // A finger or the wheel takes over. No timer in centre(): a glide that starts late would pick the poster it is leaving.
  for (const t of ['pointerdown', 'wheel']) rail.addEventListener(t, () => { gliding = false; }, { passive: true });
  rail.addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { gliding = false; pick(); }, SETTLE_MS);
    if (!gliding) pick();
  });
  state.subscribe(sync);
  sync(state.get());
  // Shown again, rotated or resized. Draws at once, not in the next frame, so the old crop never flashes after "Done".
  new ResizeObserver(() => { centre('instant'); draw(); }).observe(rail);
  return { el: rail, dots, hint, refresh: schedule };
}
