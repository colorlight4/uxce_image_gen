// Step 2: tagline radios for the active phase (SPEC R1), plus optional text features. Rebuilt when the phase changes.
import { h } from './dom.mjs';
import { resolveFeatures } from '../state.mjs';
import { buildDetails } from './step-details.mjs';

export function buildTaglineStep(config, state) {
  const group = h('fieldset', { class: 'step' });
  let shownPhase;
  let customInput;
  let refocus = false;
  const render = (s) => {
    if (s.phase !== shownPhase) {
      shownPhase = s.phase;
      const features = resolveFeatures(config, s.phase);
      customInput = null;
      const kids = config.phases[s.phase].taglines.map((t, i) =>
        h('label', { class: 'choice choice-text' },
          h('input', { type: 'radio', name: 'tagline', value: i }), h('span', {}, t)));
      if (features.customTagline) {
        customInput = h('input', { type: 'text', maxlength: 80, autocomplete: 'off', 'aria-label': 'Your own tagline', hidden: true });
        customInput.value = s.texts?.customTagline ?? '';
        customInput.addEventListener('input', () => state.set({ texts: { ...state.get().texts, customTagline: customInput.value } }));
        // value -1 = custom; render falls back to tagline 0 while the text is empty
        kids.push(h('label', { class: 'choice choice-text' },
          h('input', { type: 'radio', name: 'tagline', value: -1 }), h('span', {}, 'Write your own')), customInput);
      }
      const hadFocus = group.contains(document.activeElement); // rebuild would drop focus to <body>
      refocus = hadFocus;
      group.replaceChildren(h('legend', {}, h('h2', { class: 'step-title' }, '2. Pick a tagline')), ...kids, ...buildDetails(features, state));
    }
    const radios = group.querySelectorAll('input[name="tagline"]');
    radios.forEach((r) => { r.checked = Number(r.value) === s.taglineIndex; });
    if (refocus) { (Array.from(radios).find((r) => r.checked) ?? radios[0])?.focus(); refocus = false; }
    if (customInput) customInput.hidden = s.taglineIndex !== -1;
  };
  group.addEventListener('change', (e) => { if (e.target.name === 'tagline') state.set({ taglineIndex: Number(e.target.value) }); });
  state.subscribe(render);
  render(state.get());
  return group;
}
