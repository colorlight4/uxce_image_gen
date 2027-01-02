// Run: node src/build-site.test.mjs — T-085: the deployed folder holds one deploy's code under v/<id>/.
// Builds a site with scripts/build-site.sh, then checks that every relative import resolves inside v/<id>/,
// that boot.mjs loads css + the entry from there, and that loadConfig works with page-relative fetches.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, existsSync, statSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const site = join(mkdtempSync(join(tmpdir(), 'site-')), '_site');
execFileSync('bash', [join(repo, 'scripts/build-site.sh'), 'abc123', site], { cwd: repo });

assert.deepEqual(JSON.parse(readFileSync(join(site, 'build-id.json'))), { id: 'abc123' }, 'no commit number: no version');
// T-114: with a commit number, version = two-digit event year + number
const versioned = join(dirname(site), 'versioned');
execFileSync('bash', [join(repo, 'scripts/build-site.sh'), 'abc123', versioned, '52-dev'], { cwd: repo });
const yearConfig = JSON.parse(readFileSync(join(repo, JSON.parse(readFileSync(join(repo, 'config/active.json'))).config)));
const yy = String(yearConfig.event.startDate ?? yearConfig.event.year).slice(2, 4);
assert.deepEqual(JSON.parse(readFileSync(join(versioned, 'build-id.json'))), { id: 'abc123', version: `${yy}.52-dev` });
// T-127: with the page address, index.html gets full og:url and og:image addresses; without it, neither.
const ogTag = (dir, name) => readFileSync(join(dir, 'index.html'), 'utf8').match(new RegExp(`<meta property="${name}" content="([^"]*)">`))?.[1];
const shared = join(dirname(site), 'shared');
const picture = `assets/${String(yearConfig.event.startDate ?? yearConfig.event.year).slice(0, 4)}/share.jpg`;
for (const address of ['https://example.test/tool', 'https://example.test/tool/']) {
  execFileSync('bash', [join(repo, 'scripts/build-site.sh'), 'abc123', shared, '52', address], { cwd: repo });
  assert.equal(ogTag(shared, 'og:url'), 'https://example.test/tool/');
  // a new year without a picture yet must not block the deploy
  assert.equal(ogTag(shared, 'og:image'), existsSync(join(repo, picture)) ? `https://example.test/tool/${picture}?v=abc123` : undefined);
}
assert.equal(ogTag(site, 'og:url'), undefined);
assert.equal(ogTag(site, 'og:image'), undefined);
assert.ok(ogTag(site, 'og:title') && ogTag(site, 'og:description'), 'title and description are in the source page');
for (const f of ['index.html', 'boot.mjs', 'boot.css', 'config/active.json', 'assets', 'v/abc123/css/style.css', 'v/abc123/src/main.mjs', 'v/abc123/scripts/validate-config.mjs', 'v/abc123/scripts/vendor/config-validator.mjs']) {
  assert.ok(existsSync(join(site, f)), `${f} missing in the built site`);
}
assert.ok(!existsSync(join(site, 'src')) && !existsSync(join(site, 'css')), 'code only lives under v/<id>/');
const html = readFileSync(join(site, 'index.html'), 'utf8');
assert.ok(html.includes('src="boot.mjs"') && !html.includes('css/style.css"'), 'index.html loads boot.mjs, no unversioned css/js');
assert.ok(html.includes('href="boot.css"'), 'index.html links boot.css for the first paint (T-092)');

const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(join(site, 'v', 'abc123')).filter((f) => f.endsWith('.mjs'));
assert.ok(!files.some((f) => f.endsWith('.test.mjs')), 'test files are not deployed');
for (const f of files) {
  for (const m of readFileSync(f, 'utf8').matchAll(/(?:from|import)\s*\(?\s*['"](\.[^'"]+)['"]/g)) {
    assert.ok(existsSync(resolve(dirname(f), m[1].split('?')[0])), `${f}: ${m[1]} does not resolve`);
  }
}

// boot.mjs with stubs: picks v/<id>/ for css and the entry module.
const read = (p) => { const file = join(site, p.split('?')[0]); return existsSync(file) ? readFileSync(file, 'utf8') : null; };
globalThis.fetch = async (p) => {
  const text = read(p);
  return text === null ? { ok: false, status: 404 } : { ok: true, status: 200, json: async () => JSON.parse(text) };
};
const links = [];
globalThis.document = {
  documentElement: { dataset: { entry: 'src/config-loader.mjs' } },
  head: { append: (l) => { links.push(l.href); setTimeout(() => l.onload?.(), 0); } },
  createElement: () => ({}), getElementById: () => null, querySelector: () => null,
};
await import(join(site, 'boot.mjs'));
assert.deepEqual(links, ['v/abc123/css/style.css']);
assert.ok(!('version' in document.documentElement.dataset), 'no version in build-id.json: none on the page');

// The loader (page-relative json, module-relative validator import) works from inside v/<id>/.
const { loadConfig } = await import(join(site, 'v', 'abc123', 'src', 'config-loader.mjs'));
const r = await loadConfig();
assert.ok(r.ok, `loadConfig from the built site: ${JSON.stringify(r.errors)}`);

// Local serving (empty build id) keeps the unversioned paths: the prefix is empty when the id is.
assert.ok(readFileSync(join(repo, 'boot.mjs'), 'utf8').includes("id ? `v/${encodeURIComponent(id)}/` : ''"), 'empty id → no v/ prefix');
console.log('build-site tests passed');
