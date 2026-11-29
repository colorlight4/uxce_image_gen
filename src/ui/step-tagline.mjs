// Step 2: tagline radios for the active phase (SPEC R1). Rebuilt when the phase changes.
import { h } from './dom.mjs';

export function buildTaglineStep(config, state) {
  const group = h('fieldset', { class: 'step', role: 'radiogroup' });
  let shownPhase;
  const render = (s) => {
    if (s.phase !== shownPhase) {
      shownPhase = s.phase;
      group.replaceChildren(
        h('legend', {}, '2. Pick a tagline'),
        ...config.phases[s.phase].taglines.map((t, i) =>
          h('label', { class: 'choice choice-text' },
            h('input', { type: 'radio', name: 'tagline', value: i }), h('span', {}, t))));
    }
    group.querySelectorAll('input').forEach((r) => { r.checked = Number(r.value) === s.taglineIndex; });
  };
  group.addEventListener('change', (e) => state.set({ taglineIndex: Number(e.target.value) }));
  state.subscribe(render);
  render(state.get());
  return group;
}
