// Optional text inputs for step 2 (SPEC R8). Returns [] when no text feature is on, so nothing enters the DOM.
import { h } from './dom.mjs';

const FIELDS = [
  ['ownName', 'name', 'Your name', 40],
  ['roleCompany', 'role', 'Role / company', 60],
  ['sessionTitle', 'sessionTitle', 'Session title', 90],
];

export function buildDetails(features, state) {
  return FIELDS.filter(([feature]) => features[feature]).map(([, key, label, max]) => {
    const input = h('input', { type: 'text', maxlength: max, autocomplete: 'off' });
    input.value = state.get().texts?.[key] ?? '';
    input.addEventListener('input', () => state.set({ texts: { ...state.get().texts, [key]: input.value } }));
    return h('label', { class: 'field' }, `${label} (optional)`, input);
  });
}
