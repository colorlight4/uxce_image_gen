// build-id.json → config/active.json → year config → schema → browser validation.
// Resolves to { ok: true, config } or { ok: false, errors: [string] } — never throws.
// Every file is requested with ?v=<deploy id> so config, schema, validate-config.mjs and the validator
// load as one set; the id itself comes from a no-cache fetch, never from a cached module.
// validate-config.mjs is imported dynamically for the same reason (its cross-checks can be stale too).
import { versioned } from './build-id.mjs';
import { expandConfig } from './year.mjs';

const defaults = { fetchFn: (...a) => fetch(...a), importFn: (spec) => import(spec) };

async function getJson(fetchFn, path, cache = 'no-cache') {
  let res;
  try {
    res = await fetchFn(path, { cache });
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

async function buildId(fetchFn) {
  try { return String((await getJson(fetchFn, 'build-id.json')).id || ''); } catch { return ''; } // missing = local, no id
}

// tag = id (normal) or `${id}-retry` (fresh copies of everything cacheable)
async function attempt({ fetchFn, importFn }, tag, cache) {
  const active = await getJson(fetchFn, versioned('config/active.json', tag));
  const [config, schema] = await Promise.all([
    getJson(fetchFn, versioned(active.config, tag)),
    getJson(fetchFn, versioned('config/schema.json', tag), cache),
  ]);
  const { validateConfig } = await importFn(versioned('../scripts/validate-config.mjs', tag));
  const result = await validateConfig(config, schema, tag);
  return { config, result, file: active.config };
}

export async function loadConfig(deps = {}) {
  const d = { ...defaults, ...deps };
  try {
    const id = await buildId(d.fetchFn);
    let r = await attempt(d, id, 'no-cache');
    if (!r.result.ok && id) r = await attempt(d, `${id}-retry`, 'reload'); // stale cache safety net
    return r.result.ok ? { ok: true, config: expandConfig(r.config) } : { ok: false, errors: r.result.errors, file: r.file };
  } catch (e) {
    return { ok: false, errors: [e.message] };
  }
}
