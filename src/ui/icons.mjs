// Inline SVG icons (T-072): 24px viewBox, stroke currentColor, decorative (aria-hidden).
const PATHS = {
  download: '<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v3h16v-3"/>',
  share: '<path d="M12 15V3m0 0L8 7m4-4l4 4M4 12v8h16v-8"/>',
  upload: '<path d="M12 16V4m0 0L8 8m4-4l4 4M4 20h16"/>',
};
export function icon(name) {
  const t = document.createElement('template');
  t.innerHTML = `<svg class="icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;
  return t.content.firstChild;
}
