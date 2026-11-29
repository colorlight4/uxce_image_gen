// Tiny element builder: h('div', {class:'x'}, child|string, ...). Text goes through textContent-safe nodes.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
  el.append(...kids);
  return el;
}
