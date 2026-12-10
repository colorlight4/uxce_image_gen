// Pure: every enabled format × phase × organizer image, plus one upload cell (imageId null) per enabled format.
export function previewCells(config) {
  const cells = [];
  for (const [formatName, f] of Object.entries(config.formats)) {
    if (!f.enabled) continue;
    for (const phase of Object.keys(config.phases)) {
      for (const { id } of config.images) cells.push({ formatName, phase, imageId: id });
    }
    cells.push({ formatName, phase: Object.keys(config.phases)[0], imageId: null });
  }
  return cells;
}
