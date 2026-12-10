// Step 3 extras (SPEC R1/R8): "Look" radiogroup and caption block. Each is an empty container when its feature is off.
import { h } from './dom.mjs';
import { resolveFeatures } from '../state.mjs';
import { buildCaption } from '../caption.mjs';
import { announce } from '../a11y.mjs';

export function buildLook(config, state) {
  const group = h('fieldset', { class: 'step', role: 'radiogroup' });
  let shown = null;
  const render = (s) => {
    const on = resolveFeatures(config, s.phase).variants && config.brand.variants.length > 1;
    if (on !== shown) {
      shown = on;
      group.replaceChildren(...(on ? [h('legend', {}, 'Look'), ...config.brand.variants.map((v) =>
        h('label', { class: 'choice choice-text' }, h('input', { type: 'radio', name: 'variant', value: v.id }), h('span', {}, v.label)))] : []));
      group.hidden = !on;
    }
    group.querySelectorAll('input[name="variant"]').forEach((r) => { r.checked = r.value === (s.variant ?? config.brand.variants[0].id); });
  };
  group.addEventListener('change', (e) => { if (e.target.name === 'variant') state.set({ variant: e.target.value }); });
  state.subscribe(render);
  render(state.get());
  return group;
}

export function buildCaptionBlock(config, state) {
  const box = h('div', { class: 'caption-block' });
  let shown = null;
  let cap, alt;
  const render = (s) => {
    const on = resolveFeatures(config, s.phase).caption;
    if (on !== shown) {
      shown = on;
      box.hidden = !on;
      if (!on) { box.replaceChildren(); return; }
      cap = h('textarea', { id: 'caption-text', readonly: true, rows: 4 });
      alt = h('textarea', { id: 'alt-text', readonly: true, rows: 2 });
      const btn = h('button', { type: 'button', class: 'btn' }, 'Copy caption');
      btn.addEventListener('click', async () => {
        try { await navigator.clipboard.writeText(cap.value); announce('Caption copied.'); }
        catch { cap.focus(); cap.select(); announce('Caption selected. Copy it manually.'); } // no clipboard API (in-app browsers) or denied
      });
      box.replaceChildren(h('label', { class: 'field', for: 'caption-text' }, 'Caption'), cap,
        h('label', { class: 'field', for: 'alt-text' }, 'Alt text'), alt, btn);
    }
    if (on) { const c = buildCaption(config, s); cap.value = c.text; alt.value = c.alt; }
  };
  state.subscribe(render);
  render(state.get());
  return box;
}
