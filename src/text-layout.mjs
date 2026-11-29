// Pure text fitting: no DOM, no canvas. The caller injects measure(text, fontSize) → width in px,
// so render.mjs passes ctx.measureText and tests pass a fake.

// Greedy word wrap at one font size. A single word wider than maxWidth sits on its own line (overflows).
export function wrapText(text, maxWidth, fontSize, measure) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next, fontSize) > maxWidth) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

// Largest integer fontSize in [max, min] whose wrapped text fits the box (width and height).
// Nothing fits even at min → lines are cut to what fits and the last one ends with "…"; fits:false.
// shortcut: an over-wide single word is not hard-broken, only flagged fits:false; add char breaking if long custom taglines need it.
export function fitText(text, box, [max, min], lineHeight, measure) {
  const maxLines = (size) => Math.max(1, Math.floor(box.height / (size * lineHeight)));
  const fits = (size) => {
    const lines = wrapText(text, box.width, size, measure);
    return lines.length <= maxLines(size) && lines.every((l) => measure(l, size) <= box.width) ? lines : null;
  };
  for (let size = Math.floor(max); size >= min; size--) {
    const lines = fits(size);
    if (lines) return { fontSize: size, lines, lineHeightPx: size * lineHeight, fits: true };
  }
  const size = min;
  const lines = wrapText(text, box.width, size, measure);
  const keep = maxLines(size);
  if (lines.length > keep) {
    lines.length = keep;
    let last = lines[keep - 1];
    while (last && measure(`${last}…`, size) > box.width) last = last.slice(0, -1).trimEnd();
    lines[keep - 1] = `${last}…`;
  }
  return { fontSize: size, lines, lineHeightPx: size * lineHeight, fits: false };
}
