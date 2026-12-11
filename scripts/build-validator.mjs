// Dev-time only (not run in CI): precompile config/schema.json into a CSP-safe validator.
// Output: scripts/vendor/config-validator.mjs (self-contained ESM, no eval / new Function).
//
// Exact commands (ajv 8.20.0, ajv-formats 3.0.1, esbuild 0.28.2):
//   mkdir /tmp/vbuild && cd /tmp/vbuild && npm init -y && npm i ajv@8.20.0 ajv-formats@3.0.1 esbuild@0.28.2
//   node <repo>/scripts/build-validator.mjs        # run from /tmp/vbuild so imports resolve there
// Rerun whenever config/schema.json changes; check-config.mjs fails on a stale hash.

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const req = createRequire(join(process.cwd(), 'x.js'));
const Ajv2020 = req('ajv/dist/2020').default;
const addFormats = req('ajv-formats');
const standaloneCode = req('ajv/dist/standalone').default;
const esbuild = req('esbuild');

const raw = readFileSync(join(root, 'config/schema.json'), 'utf8');
const hash = createHash('sha256').update(raw).digest('hex');
const ajv = new Ajv2020({ allErrors: true, code: { source: true, esm: true } });
addFormats(ajv);
const code = standaloneCode(ajv, ajv.compile(JSON.parse(raw)));

const tmp = join(tmpdir(), 'cfgval-build'); // fixed name: esbuild embeds the path in a comment
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp);
writeFileSync(join(tmp, 'in.mjs'), code);
const out = esbuild.buildSync({
  entryPoints: [join(tmp, 'in.mjs')], bundle: true, format: 'esm', write: false,
  nodePaths: [join(process.cwd(), 'node_modules')], minify: false,
}).outputFiles[0].text;
rmSync(tmp, { recursive: true });
const clean = out.replace(/^\/\/ \S*in\.mjs\n/m, '');
writeFileSync(join(root, 'scripts/vendor/config-validator.mjs'), `// schema-sha256: ${hash}\n${clean}`);
console.log('wrote scripts/vendor/config-validator.mjs', hash);
