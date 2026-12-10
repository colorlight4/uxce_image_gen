// Largest rect with w/h = ratio, centred in width x height (pure, no globals).
export function gridCropRect(width, height, ratio = 3 / 4) {
  const w = width / height > ratio ? height * ratio : width;
  const h = w / ratio;
  return { x: (width - w) / 2, y: (height - h) / 2, w, h };
}
