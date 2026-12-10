// Pan/zoom math (pure). Crop = { scale, x, y }: scale >= 1 on top of the cover fit;
// x/y = offset of the image centre from the box centre, in box px. Wiring: T-024.
export const MAX_SCALE = 4;

// Drawn image size and top-left (relative to box origin) for a crop.
export function layout(imgW, imgH, box, crop) {
  const k = Math.max(box.width / imgW, box.height / imgH) * crop.scale;
  const w = imgW * k, h = imgH * k;
  return { w, h, x: (box.width - w) / 2 + crop.x, y: (box.height - h) / 2 + crop.y };
}

// Clamp scale to [1, MAX_SCALE] and pan so the image always covers the box (no empty edges).
export function clampCrop(imgW, imgH, box, crop) {
  const scale = Math.min(MAX_SCALE, Math.max(1, crop.scale));
  const { w, h } = layout(imgW, imgH, box, { scale, x: 0, y: 0 });
  const mx = (w - box.width) / 2, my = (h - box.height) / 2;
  return { scale, x: Math.min(mx, Math.max(-mx, crop.x)), y: Math.min(my, Math.max(-my, crop.y)) };
}

export const panBy = (imgW, imgH, box, crop, dx, dy) =>
  clampCrop(imgW, imgH, box, { ...crop, x: crop.x + dx, y: crop.y + dy });

// Zoom to newScale keeping the box point (px, py; relative to box centre) fixed — pinch/wheel/slider.
export function zoomTo(imgW, imgH, box, crop, newScale, px = 0, py = 0) {
  const s = Math.min(MAX_SCALE, Math.max(1, newScale)), r = s / crop.scale;
  return clampCrop(imgW, imgH, box, { scale: s, x: px - (px - crop.x) * r, y: py - (py - crop.y) * r });
}

// Pinch midpoint → zoomTo anchor. (mx, my) = midpoint minus canvas centre in CSS px; k = format px per CSS px.
// Result is in format px relative to the photo-box centre (box = format.photo, format = full canvas size).
export const pinchAnchor = (mx, my, k, box, format) => [
  mx * k - (box.x + box.width / 2 - format.width / 2),
  my * k - (box.y + box.height / 2 - format.height / 2),
];
