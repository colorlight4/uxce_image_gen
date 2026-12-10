// Format switcher (R2): native radios above the preview; each format keeps its own crop in state.crops.
import { h } from './dom.mjs';
import { announce } from '../a11y.mjs';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
export const formatLabel = (id, f) => {
  const d = gcd(f.width, f.height);
  return `${id[0].toUpperCase()}${id.slice(1)} ${f.width / d}:${f.height / d}`;
};

export function buildFormatPicker(config, state) {
  const entries = Object.entries(config.formats).filter(([, f]) => f.enabled !== false);
  const radios = entries.map(([id, f]) =>
    h('label', { class: 'choice choice-text choice-format' },
      h('input', { type: 'radio', name: 'format', value: id }),
      h('span', {}, formatLabel(id, f))));
  const group = h('fieldset', { class: 'format-picker' }, h('legend', {}, 'Format'), h('div', { class: 'choices' }, ...radios));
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
