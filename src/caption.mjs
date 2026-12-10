// Caption + alt text for step 3 (SPEC R8). fillCaption is pure.
import { buildScene } from './render.mjs';

// Unknown placeholders stay as written. Hashtags: each gets exactly one leading #, joined by spaces.
export function fillCaption(template, values) {
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in values ? values[k] : m));
}

export function buildCaption(config, state) {
  const { event } = config;
  const text = fillCaption(config.caption.template, {
    tagline: buildScene(config, state).texts.tagline,
    eventName: event.name,
    eventYear: event.year,
    eventDateLine: event.dateLine,
    hashtags: (event.hashtags ?? []).map((t) => `#${t.replace(/^#+/, '')}`).join(' '),
    url: event.url,
  });
  const alt = state.upload ? 'Your own photo' : config.images.find((i) => i.id === state.imageId)?.alt ?? '';
  return { text, alt };
}
