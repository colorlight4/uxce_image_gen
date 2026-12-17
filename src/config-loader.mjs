// Fetch config/active.json → year config → schema → browser validation.
// Resolves to { ok: true, config } or { ok: false, errors: [string] } — never throws.
import { validateConfig } from '../scripts/validate-config.mjs';
import { BUILD_ID, versioned } from './build-id.mjs';

async function getJson(path) {
  let res;
  try {
    res = await fetch(versioned(path), { cache: 'no-cache' });
  } catch (e) {
    throw new Error(`${path}: could not be loaded (${e.message})`);
  }
  if (!res.ok) throw new Error(`${path}: could not be loaded (HTTP ${res.status})`);
  try {
    return await res.json();
  } catch (e) {
    throw new Error(`${path}: is not valid JSON (${e.message})`);
  }
}

export async function loadConfig() {
  try {
    const active = await getJson('config/active.json');
    const [config, schema] = await Promise.all([getJson(active.config), getJson('config/schema.json')]);
    const result = await validateConfig(config, schema, BUILD_ID);
    return result.ok ? { ok: true, config } : { ok: false, errors: result.errors, file: active.config };
  } catch (e) {
    return { ok: false, errors: [e.message] };
  }
}
