// Step 1: organizer image picker as a native radio group (arrow keys, focus, a11y for free).
// Upload comes in M2 (T-021).
import { h } from './dom.mjs';

export function buildImageStep(config, state) {
  const radios = config.images.map((img) =>
    h('label', { class: 'choice choice-image' },
      h('input', { type: 'radio', name: 'image', value: img.id }),
      h('img', { src: img.file, alt: img.alt, width: 160, height: 120 }),
      h('span', {}, img.label)));
  const group = h('fieldset', { class: 'step', role: 'radiogroup' },
    h('legend', {}, '1. Pick an image'), ...radios);
  group.addEventListener('change', (e) => state.set({ imageId: e.target.value }));
  const sync = (s) => radios.forEach((l) => { l.firstChild.checked = l.firstChild.value === s.imageId; });
  state.subscribe(sync);
  sync(state.get());
  return group;
}
