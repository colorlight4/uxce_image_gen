// Brand tokens → CSS custom properties (T-072). Pure helpers + one DOM-touching apply().
const lin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (hex) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? [...h].map((x) => x + x).join('') : h;
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(f.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrastRatio = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
// White or ink, whichever reads better on the accent. Ties go to ink.
export const pickOnAccent = (accent, ink) => (contrastRatio(accent, ink) >= contrastRatio(accent, '#ffffff') ? ink : '#ffffff');

// Reserved colour name `onAccent` for picture text/logo on an accent frame: white, unless white on accent is below 2:1 (then ink).
// Deliberately weaker than pickOnAccent: Felix wants white on the 2027 olive (2.45:1).
export const onAccent = (accent, ink) => (contrastRatio(accent, '#ffffff') < 2 ? ink : '#ffffff');

export function applyBrand(config, root = document.documentElement) {
  const { accent, ink, paper } = config.brand.colors;
  const set = (k, v) => root.style.setProperty(k, v);
  set('--accent', accent);
  set('--ink', ink);
  set('--paper', paper);
  set('--on-accent', pickOnAccent(accent, ink));
  const { fonts } = config.brand;
  set('--font-heading', `"${fonts[0].family}", system-ui, sans-serif`);
  set('--font-body', `"${(fonts[1] ?? fonts[0]).family}", system-ui, sans-serif`);
}
