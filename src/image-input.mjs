// User upload → ImageBitmap (EXIF-upright, max edge 4000px). Memory only; nothing persisted (R5b).
export const MAX_EDGE = 4000;

// Pure: target size so the longer edge is <= max (never upscales).
export function fitEdge(w, h, max = MAX_EDGE) {
  const k = Math.min(1, max / Math.max(w, h));
  return { width: Math.round(w * k), height: Math.round(h * k) };
}

export const HEIC_MESSAGE = 'This HEIC photo could not be read in this browser. Open this page in Safari (iOS 17+), or set your camera to JPEG and try again.';
export const GENERIC_MESSAGE = 'Could not read this image. Please try a JPEG or PNG.';

// Pure: user-facing decode-error text. HEIC/HEIF by MIME type or extension (type is often empty on desktop).
export function decodeErrorMessage(file) {
  const heic = /^image\/hei[cf]/.test(file.type || '') || /\.hei[cf]$/i.test(file.name || '');
  return heic ? HEIC_MESSAGE : GENERIC_MESSAGE;
}

// Throws an Error with a user-facing message on decode failure. Retries once at 2000px if the canvas fails (ARCHITECTURE.md).
export async function loadUpload(file, max = MAX_EDGE) {
  let bmp;
  try {
    bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch (err) {
    throw new Error(decodeErrorMessage(file), { cause: err });
  }
  const { width, height } = fitEdge(bmp.width, bmp.height, max);
  if (width === bmp.width && height === bmp.height) return bmp;
  try {
    const c = Object.assign(document.createElement('canvas'), { width, height });
    c.getContext('2d').drawImage(bmp, 0, 0, width, height);
    const out = await createImageBitmap(c);
    bmp.close();
    return out;
  } catch (err) {
    bmp.close();
    if (max <= 2000) throw err;
    return loadUpload(file, 2000);
  }
}
