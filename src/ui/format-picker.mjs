// Format switcher (R2): native radios, the third choice in the steps (after the tagline, before the
// buttons). Renders nothing when fewer than 2 formats are enabled (T-069); each format keeps its
// own crop in state.crops.
import { h } from './dom.mjs';
import { announce } from '../a11y.mjs';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const FORMAT_WORDS = { portrait: 'Post', square: 'Square', story: 'Story', landscape: 'Landscape', avatar: 'Avatar' };
// Visible label: use word first, ratio as secondary text. Accessible name carries the same meaning.
export const formatLabel = (id, f) => {
  const d = gcd(f.width, f.height);
  return `${FORMAT_WORDS[id] ?? id} ${f.width / d}:${f.height / d}`;
};

export function buildFormatPicker(config, state) {
  const entries = Object.entries(config.formats).filter(([, f]) => f.enabled !== false);
  const group = h('fieldset', { class: 'format-picker' });
  if (entries.length < 2) {
    group.hidden = true; // one format: nothing to choose, nothing in the DOM to read past
    return group;
  }
  const radios = entries.map(([id, f]) =>
    h('label', { class: 'choice choice-text choice-format' },
      h('input', { type: 'radio', name: 'format', value: id }),
      h('span', {}, formatLabel(id, f))));
  group.append(h('legend', {}, 'Format'), h('div', { class: 'choices' }, ...radios));
  group.addEventListener('change', (e) => {
    const id = e.target.value;
    const f = config.formats[id];
    state.set({ format: id });
    announce(`${id[0].toUpperCase()}${id.slice(1)} format, ${f.width} by ${f.height}`);
  });
  const sync = (s) => radios.forEach((l) => { l.firstChild.checked = l.firstChild.value === s.format; });
  state.subscribe(sync);
  sync(state.get());
  return group;
}
