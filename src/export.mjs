// Full-resolution export through the same buildScene → loadAssets → renderScene path as the preview.
import { buildScene, loadAssets, renderScene } from './render.mjs';

export const MAX_BYTES = 5 * 1024 * 1024;

// Resolves { blob, mimeType } or throws an Error with a user-readable message.
// stateValues = state.get() (plain values), NOT the store.
export async function exportBlob(config, stateValues, formatName = stateValues.format ?? config.defaultFormat) {
  const scene = buildScene(config, stateValues, formatName);
  const { assets, missing } = await loadAssets(scene);
  if (missing.length) throw new Error(`Cannot export, missing ${missing.map((m) => `${m.role} (${m.file ?? 'none configured'})`).join(', ')}.`);
  const canvas = document.createElement('canvas');
  canvas.width = scene.format.width;
  canvas.height = scene.format.height;
  renderScene(canvas.getContext('2d'), scene, assets); // identity transform: 1 canvas px = 1 format px
  const { mimeType, quality } = scene.format.export;
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));
  if (!blob || blob.type !== mimeType) throw new Error(`This browser could not create a ${mimeType} file.`);
  if (blob.size > MAX_BYTES) throw new Error(`The image is ${(blob.size / 1048576).toFixed(1)} MB, over the 5 MB limit. Lower export.quality in the config.`);
  return { blob, mimeType };
}
