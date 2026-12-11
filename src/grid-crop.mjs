// Largest rect with w/h = ratio, centred in width x height (pure, no globals).
export function gridCropRect(width, height, ratio = 3 / 4) {
  const w = width / height > ratio ? height * ratio : width;
  const h = w / ratio;
  return { x: (width - w) / 2, y: (height - h) / 2, w, h };
}

// Format px per CSS px, so overlay lines keep a fixed CSS width at any preview size (1 if hidden/tests: cssW 0/undefined).
export const gridCropScale = (formatWidth, cssW) => (cssW ? formatWidth / cssW : 1);
