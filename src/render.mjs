// One render path for preview and (later) export: buildScene → loadAssets → renderScene.
// renderScene draws in format pixels; the caller sets the ctx transform (preview: canvas.width / format.width, export: 1).
import { fitText } from './text-layout.mjs';
import { layout } from './crop.mjs';
import { resolveFeatures } from './state.mjs';
import { onAccent } from './theme.mjs';

const imageCache = new Map(); // url → Promise<HTMLImageElement>; failures are evicted so a retry can succeed

async function decode(url) {
  let src = url;
  if (/\.svg$/i.test(url)) {
    // Firefox reports 0×0 for a viewBox-only SVG; give the root explicit size from its viewBox.
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    let text = await res.text();
    const vb = text.match(/<svg\b[^>]*\sviewBox="[\d.\s-]*?([\d.]+)\s+([\d.]+)"/);
    if (vb && !/<svg\b[^>]*\swidth=/.test(text)) text = text.replace('<svg', `<svg width="${vb[1]}" height="${vb[2]}"`);
    src = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  }
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
}

export function loadImage(url) {
  if (!imageCache.has(url)) {
    const p = decode(url).catch((e) => {
      imageCache.delete(url);
      throw new Error(`Could not load ${url} (${e?.message ?? e})`);
    });
    imageCache.set(url, p);
  }
  return imageCache.get(url);
}

// Pure: everything renderScene needs except the decoded images.
export const DEFAULT_CROP = { scale: 1, x: 0, y: 0 }; // cover fit, centred: always gap-free, so no clamp needed until the user edits

export function buildScene(config, state, formatName = state.format ?? config.defaultFormat) {
  const format = config.formats[formatName];
  const phase = config.phases[state.phase];
  const font = config.brand.fonts[0];
  const features = resolveFeatures(config, state.phase);
  const t = state.texts ?? {};
  const custom = features.customTagline && state.taglineIndex === -1 ? t.customTagline?.trim() : '';
  const extra = {};
  for (const [feature, key] of [['ownName', 'name'], ['roleCompany', 'role'], ['sessionTitle', 'sessionTitle']]) {
    if (features[feature] && t[key]?.trim()) extra[key] = t[key].trim();
  }
  // Feature off → first variant always; unknown id falls back to it too.
  const variants = config.brand.variants;
  const variant = (features.variants && variants.find((v) => v.id === state.variant)) || variants[0];
  const colors = { ...config.brand.colors, ...variant.colorOverrides };
  return {
    formatName,
    format,
    colors: { ...colors, onAccent: onAccent(colors.accent, colors.ink) },
    fontFamily: font?.family,
    fontWeight: font?.weight ?? 700,
    logoColor: config.brand.logoColor,
    crop: state.crops?.[formatName] ?? DEFAULT_CROP,
    upload: state.upload ?? null, // user ImageBitmap (memory only); replaces the organizer photo
    files: { photo: state.upload ? undefined : config.images.find((i) => i.id === state.imageId)?.file, mask: variant.maskOverrides?.[formatName] ?? format.mask, logo: config.brand.logo },
    texts: { tagline: custom || phase.taglines[Math.max(state.taglineIndex, 0)] || '', ...(phase.headline && { headline: phase.headline }), ...extra },
  };
}

// Never rejects: missing files come back in `missing` (file + reason) so the UI can name them.
export async function loadAssets(scene) {
  const entries = Object.entries(scene.files).filter(([role, url]) => !(role === 'photo' && scene.upload) && !(role === 'mask' && !url)); // no mask configured = nothing over the photo
  const results = await Promise.allSettled(entries.map(([, url]) => (url ? loadImage(url) : Promise.reject(new Error('no file configured')))));
  const assets = {};
  const missing = [];
  if (scene.upload) assets.photo = scene.upload;
  results.forEach((r, i) => {
    if (r.status === 'fulfilled') assets[entries[i][0]] = r.value;
    else missing.push({ role: entries[i][0], file: entries[i][1], message: r.reason.message });
  });
  return { assets, missing };
}

function drawCover(ctx, img, box, crop) {
  const l = layout(img.naturalWidth ?? img.width, img.naturalHeight ?? img.height, box, crop);
  ctx.drawImage(img, box.x + l.x, box.y + l.y, l.w, l.h);
}

// tint: optional CSS color; paints the image's shape in that color (source-in on an offscreen canvas).
function drawContain(ctx, img, box, tint) {
  const k = Math.min(box.width / img.naturalWidth, box.height / img.naturalHeight);
  const w = img.naturalWidth * k;
  const h = img.naturalHeight * k;
  const [x, y] = [box.x + (box.width - w) / 2, box.y + (box.height - h) / 2];
  if (!tint) return void ctx.drawImage(img, x, y, w, h);
  const c = typeof OffscreenCanvas === 'function' ? new OffscreenCanvas(Math.ceil(w), Math.ceil(h)) : Object.assign(document.createElement('canvas'), { width: Math.ceil(w), height: Math.ceil(h) });
  const t = c.getContext('2d');
  t.drawImage(img, 0, 0, w, h);
  t.globalCompositeOperation = 'source-in';
  t.fillStyle = tint;
  t.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(c, x, y, w, h);
}

function drawText(ctx, scene, box, raw) {
  if (!box || !raw) return;
  const text = box.transform === 'uppercase' ? raw.toUpperCase() : raw; // before measuring, or the autofit is wrong
  const family = scene.fontFamily ? `"${scene.fontFamily}", system-ui, sans-serif` : 'system-ui, sans-serif';
  const font = (size) => `${scene.fontWeight} ${size}px ${family}`;
  const measure = (t, size) => { ctx.font = font(size); return ctx.measureText(t).width; };
  const fit = fitText(text, box, box.fontSize, box.lineHeight ?? 1.15, measure);
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.width, box.height);
  ctx.clip();
  ctx.font = font(fit.fontSize);
  ctx.fillStyle = scene.colors[box.color] ?? box.color;
  ctx.textBaseline = 'top';
  ctx.textAlign = box.align ?? 'left';
  const x = ctx.textAlign === 'center' ? box.x + box.width / 2 : ctx.textAlign === 'right' ? box.x + box.width : box.x;
  fit.lines.forEach((line, i) => ctx.fillText(line, x, box.y + i * fit.lineHeightPx));
  ctx.restore();
}

// Draws photo → mask → texts → logo. A missing asset is skipped (the caller reports it).
export function renderScene(ctx, scene, assets) {
  const { format } = scene;
  ctx.clearRect(0, 0, format.width, format.height);
  ctx.fillStyle = scene.colors[format.background] ?? scene.colors.paper ?? '#fff';
  ctx.fillRect(0, 0, format.width, format.height);
  if (assets.photo) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(format.photo.x, format.photo.y, format.photo.width, format.photo.height);
    ctx.clip();
    drawCover(ctx, assets.photo, format.photo, scene.crop);
    ctx.restore();
  }
  if (assets.mask) ctx.drawImage(assets.mask, 0, 0, format.width, format.height);
  drawText(ctx, scene, format.tagline, scene.texts.tagline);
  drawText(ctx, scene, format.headline, scene.texts.headline);
  for (const key of ['name', 'role', 'sessionTitle']) drawText(ctx, scene, format[key], scene.texts[key]);
  if (assets.logo && format.logo) drawContain(ctx, assets.logo, format.logo, scene.colors[scene.logoColor]);
}
